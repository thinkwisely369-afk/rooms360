<?php

namespace App\Features\AdvancedBooking\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Property;

class Booking extends Model
{
    use HasFactory;

    protected $table = 'adv_bookings';
    protected $guarded = [];

    public function hotel()
    {
        return $this->belongsTo(Property::class, 'hotel_id');
    }

    public function guest()
    {
        return $this->belongsTo(Guest::class);
    }

    public function room()
    {
        return $this->belongsTo(Room::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }
}
