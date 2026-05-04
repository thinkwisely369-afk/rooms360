<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Property extends Model
{
    use HasFactory;

    protected $fillable = [
        'registration_id',
        'name',
        'owner_name',
        'email',
        'phone',
        'address',
        'city',
        'district',
        'ac_rooms',
        'non_ac_rooms',
        'total_rooms',
        'description',
        'main_image',
        'other_images',
        'gov_doc',
        'quality_rating',
        'b360_agent_code',
        'privacy_badges',
        'status',
        'registration_info',
        'service_charge_pct',
        'tourism_levy_pct',
        'plan',
        'agent_name',
        'agent_phone',
    ];

    protected $casts = [
        'other_images' => 'array',
        'privacy_badges' => 'array',
        'quality_rating' => 'float',
    ];

    protected $appends = [
        'ac_rooms_count',
        'non_ac_rooms_count',
        'total_rooms_count',
    ];

    public function rooms()
    {
        return $this->hasMany(Room::class);
    }

    public function getAcRoomsCountAttribute()
    {
        $count = $this->rooms()->where('has_ac', true)->count();
        return $count > 0 ? $count : ($this->ac_rooms ?? 0);
    }

    public function getNonAcRoomsCountAttribute()
    {
        $count = $this->rooms()->where('has_ac', false)->count();
        return $count > 0 ? $count : ($this->non_ac_rooms ?? 0);
    }

    public function getTotalRoomsCountAttribute()
    {
        $count = $this->rooms()->count();
        return $count > 0 ? $count : ($this->total_rooms ?? ($this->ac_rooms + $this->non_ac_rooms));
    }
}
