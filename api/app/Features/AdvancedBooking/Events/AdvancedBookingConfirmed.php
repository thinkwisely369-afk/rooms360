<?php

namespace App\Features\AdvancedBooking\Events;

use App\Features\AdvancedBooking\Models\Booking;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AdvancedBookingConfirmed
{
    use Dispatchable, SerializesModels;

    public $booking;

    /**
     * Create a new event instance.
     */
    public function __construct(Booking $booking)
    {
        $this->booking = $booking;
    }
}
