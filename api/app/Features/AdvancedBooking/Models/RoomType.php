<?php

namespace App\Features\AdvancedBooking\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Property;

class RoomType extends Model
{
    use HasFactory;

    protected $table = 'adv_room_types';
    protected $guarded = [];

    public function hotel()
    {
        return $this->belongsTo(Property::class, 'hotel_id');
    }

    public function rooms()
    {
        return $this->hasMany(Room::class);
    }
}
