<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePropertyRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'hotelName' => 'required|string|max:255',
            'ownerName' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
            'address' => 'required|string',
            'city' => 'required|string|max:100',
            'district' => 'required|string|max:100',
            'acRooms' => 'required|integer|min:0',
            'nonAcRooms' => 'required|integer|min:0',
            'description' => 'nullable|string',
            'agentCode' => 'nullable|string|max:20',
            'privacyBadges' => 'nullable|array',
            'privacyBadges.*' => 'string|in:Discreet Entry,No ID Storage,Private Parking,Self Check-in',
            'quality_rating' => 'nullable|numeric|min:0|max:5',
            'mainImage' => 'required|image|mimes:webp,jpeg,png,jpg|max:2048',
            'otherImages.*' => 'required|image|mimes:webp,jpeg,png,jpg|max:2048',
            'govDoc' => 'required|file|mimes:pdf,jpg,png,jpeg|max:5120',
        ];
    }
}
