<?php

namespace App\Features\AdvancedBooking\Controllers;

use App\Http\Controllers\Controller;
use App\Features\AdvancedBooking\Models\Guest;
use Illuminate\Http\Request;

class GuestController extends Controller
{
    public function index(Request $request)
    {
        $hotelId = $request->user()->property_id;
        $guests = Guest::where('hotel_id', $hotelId)->get();

        return $guests->map(function($guest) {
            return [
                'id' => (string) $guest->id,
                'name' => $guest->name,
                'email' => $guest->email,
                'phone' => $guest->phone,
                'nationality' => $guest->nationality,
                'visits' => $guest->visits,
                'totalSpent' => (float) $guest->total_spent,
                'lastVisit' => $guest->last_visit ?? '',
                'preferences' => $guest->preferences ?? [],
                'vip' => (bool) $guest->vip,
            ];
        });
    }
}
