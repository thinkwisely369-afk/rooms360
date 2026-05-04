<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = [
        'property_id',
        'google_id',
        'reviewer_name',
        'reviewer_avatar',
        'rating',
        'comment',
    ];

    protected $casts = [
        'rating' => 'integer',
    ];

    protected $hidden = ['google_id'];

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}
