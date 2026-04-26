<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function index()
    {
        $bookings = Booking::with(['guest', 'room.roomType'])->get();

        return $bookings->map(function($booking) {
            return [
                'id' => (string) $booking->id,
                'guestName' => $booking->guest->name,
                'guestEmail' => $booking->guest->email,
                'guestPhone' => $booking->guest->phone,
                'roomNumber' => $booking->room->number,
                'roomType' => $booking->room->roomType->name,
                'checkIn' => $booking->check_in,
                'checkOut' => $booking->check_out,
                'status' => $booking->status,
                'paymentStatus' => $booking->payment_status,
                'totalAmount' => (float) $booking->total_amount,
                'paidAmount' => (float) $booking->paid_amount,
                'notes' => $booking->notes ?? '',
            ];
        });
    }
}
