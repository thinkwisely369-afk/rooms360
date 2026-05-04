<?php

namespace App\Features\AdvancedBooking\Controllers;

use App\Http\Controllers\Controller;
use App\Features\AdvancedBooking\Models\Booking;
use App\Features\AdvancedBooking\Models\Guest;
use App\Features\AdvancedBooking\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use App\Features\AdvancedBooking\Events\AdvancedBookingConfirmed;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $hotelId = $request->user()->property_id;
        $bookings = Booking::where('hotel_id', $hotelId)
            ->with(['guest', 'room.roomType'])
            ->get();

        return $bookings->map(function (Booking $booking) {
            return $this->formatBooking($booking);
        });
    }

    public function store(Request $request)
    {
        $hotelId = $request->user()->property_id;
        $data = $request->validate([
            'guestName'     => 'required|string',
            'guestEmail'    => 'required|email',
            'guestPhone'    => 'nullable|string',
            'roomNumber'    => 'required|string',
            'checkIn'       => 'required|date',
            'checkOut'      => 'required|date|after:checkIn',
            'notes'          => 'nullable|string',
            'totalAmount'    => 'required|numeric|min:0',
            'advancePayment' => 'nullable|numeric|min:0',
        ]);

        $room = Room::where('hotel_id', $hotelId)
            ->where('number', $data['roomNumber'])
            ->firstOrFail();

        $guest = Guest::firstOrCreate(
            ['email' => $data['guestEmail'], 'hotel_id' => $hotelId],
            [
                'name'  => $data['guestName'],
                'phone' => $data['guestPhone'] ?? '',
                'hotel_id' => $hotelId,
            ]
        );
        
        if ($guest->hotel_id !== $hotelId) {
             // In case it found a guest from another hotel by email (though and hotel_id in firstOrCreate prevents this if and index exists)
             // But let's be safe
             $guest = Guest::create([
                'email' => $data['guestEmail'],
                'name'  => $data['guestName'],
                'phone' => $data['guestPhone'] ?? '',
                'hotel_id' => $hotelId,
             ]);
        } else {
            $guest->update(['name' => $data['guestName'], 'phone' => $data['guestPhone'] ?? $guest->phone]);
        }

        $advancePayment = (float) ($data['advancePayment'] ?? 0);
        $total = (float) $data['totalAmount'];

        $paymentStatus = 'pending';
        if ($advancePayment >= $total && $total > 0) {
            $paymentStatus = 'paid';
        } elseif ($advancePayment > 0) {
            $paymentStatus = 'partial';
        }

        $affiliate = DB::table('hotel_affiliate_links')->where('hotel_id', $hotelId)->first();
        $agentCode = $affiliate ? $affiliate->agent_code : null;

        $booking = Booking::create([
            'hotel_id'       => $hotelId,
            'guest_id'       => $guest->id,
            'room_id'        => $room->id,
            'check_in'       => $data['checkIn'],
            'check_out'      => $data['checkOut'],
            'status'         => 'confirmed',
            'payment_status' => $paymentStatus,
            'total_amount'   => $total,
            'paid_amount'    => $advancePayment,
            'notes'          => $data['notes'] ?? '',
            'agent_code'     => $agentCode,
        ]);

        // Trigger real-time commission notification to B360 via Event
        event(new AdvancedBookingConfirmed($booking));

        $booking->load(['guest', 'room.roomType']);

        // Send Google Calendar ICS to hotel if calendar_email is set
        $calendarEmail = $request->user()?->calendar_email;
        if ($calendarEmail) {
            $this->sendCalendarInvite($booking, $calendarEmail, $request->user()->hotel_name ?? 'Hotel');
        }

        return response()->json($this->formatBooking($booking), 201);
    }

    private function formatBooking(Booking $booking): array
    {
        return [
            'id'            => (string) $booking->id,
            'guestName'     => $booking->guest->name,
            'guestEmail'    => $booking->guest->email,
            'guestPhone'    => $booking->guest->phone ?? '',
            'roomNumber'    => $booking->room->number,
            'roomType'      => $booking->room->roomType->name,
            'checkIn'       => $booking->check_in,
            'checkOut'      => $booking->check_out,
            'status'        => $booking->status,
            'paymentStatus' => $booking->payment_status,
            'totalAmount'   => (float) $booking->total_amount,
            'paidAmount'    => (float) $booking->paid_amount,
            'notes'         => $booking->notes ?? '',
        ];
    }

    private function sendCalendarInvite(Booking $booking, string $calendarEmail, string $hotelName): void
    {
        try {
            $checkIn  = \Carbon\Carbon::parse($booking->check_in);
            $checkOut = \Carbon\Carbon::parse($booking->check_out);
            $uid      = 'booking-' . $booking->id . '@hms.rooms360.lk';
            $now      = now()->format('Ymd\THis\Z');

            $ics = implode("\r\n", [
                'BEGIN:VCALENDAR',
                'VERSION:2.0',
                'PRODID:-//HotelOS//HotelOS//EN',
                'METHOD:REQUEST',
                'BEGIN:VEVENT',
                'UID:' . $uid,
                'DTSTAMP:' . $now,
                'DTSTART;VALUE=DATE:' . $checkIn->format('Ymd'),
                'DTEND;VALUE=DATE:'   . $checkOut->format('Ymd'),
                'SUMMARY:Reservation: ' . $booking->guest->name . ' - Room ' . $booking->room->number,
                'DESCRIPTION:Guest: ' . $booking->guest->name
                    . '\nRoom: ' . $booking->room->number . ' (' . $booking->room->roomType->name . ')'
                    . '\nCheck-in: ' . $booking->check_in
                    . '\nCheck-out: ' . $booking->check_out
                    . '\nTotal: LKR ' . number_format($booking->total_amount, 2),
                'ORGANIZER:mailto:noreply@hms.rooms360.lk',
                'END:VEVENT',
                'END:VCALENDAR',
            ]);

            \Illuminate\Support\Facades\Http::withHeaders([
                'api-key'      => env('BREVO_API_KEY'),
                'Content-Type' => 'application/json',
            ])->post('https://api.brevo.com/v3/smtp/email', [
                'sender'      => ['name' => 'HotelOS', 'email' => 'noreply@hms.rooms360.lk'],
                'to'          => [['email' => $calendarEmail, 'name' => $hotelName]],
                'subject'     => 'New Booking: ' . $booking->guest->name . ' (Room ' . $booking->room->number . ', ' . $booking->check_in . ')',
                'htmlContent' => '<p>A new reservation has been confirmed. The booking details are attached as a calendar event.</p>'
                    . '<ul>'
                    . '<li><strong>Guest:</strong> ' . $booking->guest->name . '</li>'
                    . '<li><strong>Room:</strong> ' . $booking->room->number . ' (' . $booking->room->roomType->name . ')</li>'
                    . '<li><strong>Check-in:</strong> ' . $booking->check_in . '</li>'
                    . '<li><strong>Check-out:</strong> ' . $booking->check_out . '</li>'
                    . '<li><strong>Total:</strong> LKR ' . number_format($booking->total_amount, 2) . '</li>'
                    . '</ul>'
                    . '<p>Open the attached <strong>.ics</strong> file to add this booking to Google Calendar.</p>',
                'attachment'  => [[
                    'content' => base64_encode($ics),
                    'name'    => 'booking-' . $booking->id . '.ics',
                ]],
            ])->throw();
        } catch (\Throwable $e) {
            \Log::error('Calendar invite failed: ' . $e->getMessage());
        }
    }
}
