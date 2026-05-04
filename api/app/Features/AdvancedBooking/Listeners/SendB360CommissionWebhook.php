<?php

namespace App\Features\AdvancedBooking\Listeners;

use App\Features\AdvancedBooking\Events\AdvancedBookingConfirmed;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SendB360CommissionWebhook
{
    /**
     * Handle the event.
     */
    public function handle(AdvancedBookingConfirmed $event): void
    {
        $booking = $event->booking;

        if (!$booking->agent_code) {
            return;
        }

        try {
            Http::withHeaders([
                'X-B360-Token' => config('services.b360.token'),
            ])->post('https://b360.rooms360.lk/api/v1/webhooks/commissions', [
                'type' => 'advanced_booking_confirmed',
                'booking_id' => $booking->id,
                'agent_code' => $booking->agent_code,
                'hotel_id' => $booking->hotel_id,
                'total_amount' => $booking->total_amount,
                'guest_name' => $booking->guest?->name ?? 'Guest',
                'timestamp' => now()->toISOString(),
            ]);
        } catch (\Throwable $e) {
            Log::error('B360 Webhook failed for booking ' . $booking->id . ': ' . $e->getMessage());
        }
    }
}
