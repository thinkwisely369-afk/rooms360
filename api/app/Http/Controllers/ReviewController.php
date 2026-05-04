<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ReviewController extends Controller
{
    public function index($propertyId)
    {
        $reviews = Review::where('property_id', $propertyId)
            ->orderBy('created_at', 'desc')
            ->get(['id', 'reviewer_name', 'reviewer_avatar', 'rating', 'comment', 'created_at']);

        $avg = Review::where('property_id', $propertyId)->avg('rating');

        return response()->json([
            'reviews' => $reviews,
            'average' => $avg ? round($avg, 1) : null,
            'count'   => $reviews->count(),
        ]);
    }

    public function store(Request $request, $propertyId)
    {
        $request->validate([
            'credential' => 'required|string',
            'rating'     => 'required|integer|min:1|max:5',
            'comment'    => 'nullable|string|max:500',
        ]);

        // Verify Google ID token via tokeninfo endpoint
        $credential = $request->credential;
        $response   = @file_get_contents(
            'https://oauth2.googleapis.com/tokeninfo?id_token=' . urlencode($credential)
        );

        if (!$response) {
            return response()->json(['message' => 'Could not verify Google token'], 401);
        }

        $tokenData = json_decode($response, true);

        if (empty($tokenData['sub']) || empty($tokenData['name'])) {
            return response()->json(['message' => 'Invalid Google token'], 401);
        }

        $expectedAudience = config('services.google.client_id');
        if ($expectedAudience && $tokenData['aud'] !== $expectedAudience) {
            return response()->json(['message' => 'Token audience mismatch'], 401);
        }

        Property::findOrFail($propertyId);

        $review = Review::updateOrCreate(
            ['property_id' => $propertyId, 'google_id' => $tokenData['sub']],
            [
                'reviewer_name'   => $tokenData['name'],
                'reviewer_avatar' => $tokenData['picture'] ?? null,
                'rating'          => $request->rating,
                'comment'         => $request->comment,
            ]
        );

        Log::info('Review submitted for property ' . $propertyId . ' by ' . $tokenData['name']);

        return response()->json($review->only([
            'id', 'reviewer_name', 'reviewer_avatar', 'rating', 'comment', 'created_at'
        ]), 201);
    }
}
