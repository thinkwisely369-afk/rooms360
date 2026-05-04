<?php

namespace App\Services;

use App\Models\Room;
use App\Models\Booking;
use Carbon\Carbon;

class BookingService
{
    /**
     * Check if a room is available for a specified date range.
     */
    public function isRoomAvailable(int $roomId, string $startDate, string $endDate): bool
    {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);

        return !Booking::where('room_id', $roomId)
            ->where(function ($query) use ($start, $end) {
                $query->whereBetween('check_in_date', [$start, $end->copy()->subDay()])
                    ->orWhereBetween('check_out_date', [$start->copy()->addDay(), $end])
                    ->orWhere(function ($q) use ($start, $end) {
                        $q->where('check_in_date', '<', $start)
                            ->where('check_out_date', '>', $end);
                    });
            })
            ->whereIn('status', ['confirmed', 'pending', 'checked_in'])
            ->exists();
    }

    /**
     * Calculate total price including taxes and service charges.
     */
    public function calculateTotalPrice(Room $room, string $startDate, string $endDate): float
    {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);
        $nights = $start->diffInDays($end);
        
        $basePrice = $room->roomType->base_price * $nights;
        $property = $room->property;

        $serviceCharge = $basePrice * ($property->service_charge_pct / 100);
        $tourismLevy = $basePrice * ($property->tourism_levy_pct / 100);

        return round($basePrice + $serviceCharge + $tourismLevy, 2);
    }
}
