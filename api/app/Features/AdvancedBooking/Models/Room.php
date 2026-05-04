<?php

namespace App\Features\AdvancedBooking\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Property;

class Room extends Model
{
    use HasFactory;

    protected $table = 'adv_rooms';
    protected $guarded = [];

    public function hotel()
    {
        return $this->belongsTo(Property::class, 'hotel_id');
    }

    public function roomType()
    {
        return $this->belongsTo(RoomType::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }
}
