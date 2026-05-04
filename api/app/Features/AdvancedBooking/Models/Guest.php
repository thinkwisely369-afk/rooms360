<?php

namespace App\Features\AdvancedBooking\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Property;

class Guest extends Model
{
    use HasFactory;

    protected $table = 'adv_guests';
    protected $guarded = [];

    protected $casts = [
        'preferences' => 'array',
        'vip' => 'boolean',
    ];

    public function hotel()
    {
        return $this->belongsTo(Property::class, 'hotel_id');
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }
}
