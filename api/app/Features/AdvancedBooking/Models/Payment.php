<?php

namespace App\Features\AdvancedBooking\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Property;

class Payment extends Model
{
    use HasFactory;

    protected $table = 'adv_payments';
    protected $guarded = [];

    public function hotel()
    {
        return $this->belongsTo(Property::class, 'hotel_id');
    }

    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }
}
