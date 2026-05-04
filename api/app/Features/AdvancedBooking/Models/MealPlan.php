<?php

namespace App\Features\AdvancedBooking\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Property;

class MealPlan extends Model
{
    protected $table = 'adv_meal_plans';
    protected $fillable = ['hotel_id', 'name', 'description', 'price'];

    public function hotel()
    {
        return $this->belongsTo(Property::class, 'hotel_id');
    }
}
