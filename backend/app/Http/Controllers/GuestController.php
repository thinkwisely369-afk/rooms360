<?php

namespace App\Http\Controllers;

use App\Models\Guest;
use Illuminate\Http\Request;

class GuestController extends Controller
{
    public function index()
    {
        $guests = Guest::all();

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
