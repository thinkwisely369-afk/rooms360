<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\LogoController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\GuestController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\MealPlanController;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        $user = $request->user();
        return [
            'id'            => (string) $user->id,
            'name'          => $user->name,
            'email'         => $user->email,
            'role'          => $user->role,
            'hotelName'     => $user->hotel_name,
            'hotelId'       => $user->hotel_id,
            'calendarEmail' => $user->calendar_email,
            'logoUrl'       => $user->logo_path
                                ? \Illuminate\Support\Facades\Storage::disk('public')->url($user->logo_path)
                                : null,
        ];
    });

    Route::put('/profile', function (Request $request) {
        $data = $request->validate([
            'calendarEmail' => 'nullable|email|max:255',
            'hotelName'     => 'nullable|string|max:255',
        ]);
        $user = $request->user();
        $updates = [];
        if ($request->has('calendarEmail')) {
            $updates['calendar_email'] = $data['calendarEmail'] ?? null;
        }
        if (!empty($data['hotelName'])) {
            $updates['hotel_name'] = $data['hotelName'];
        }
        if ($updates) {
            $user->update($updates);
        }
        return ['message' => 'Profile updated.', 'calendarEmail' => $user->fresh()->calendar_email];
    });

    Route::post('/logo', [LogoController::class, 'upload']);
    Route::delete('/logo', [LogoController::class, 'remove']);

    Route::get('/rooms', [RoomController::class, 'index']);
    Route::post('/rooms', [RoomController::class, 'store']);
    Route::put('/rooms/{room}', [RoomController::class, 'update']);
    Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);
    Route::get('/reservations', [BookingController::class, 'index']);
    Route::post('/reservations', [BookingController::class, 'store']);
    Route::get('/guests', [GuestController::class, 'index']);
    Route::get('/analytics', [AnalyticsController::class, 'index']);

    Route::get('/meal-plans', [MealPlanController::class, 'index']);
    Route::post('/meal-plans', [MealPlanController::class, 'store']);
    Route::put('/meal-plans/{mealPlan}', [MealPlanController::class, 'update']);
    Route::delete('/meal-plans/{mealPlan}', [MealPlanController::class, 'destroy']);

    Route::get('/admin/hotels', [AdminController::class, 'hotels']);
    Route::get('/admin/pending', [AdminController::class, 'pending']);
    Route::post('/admin/approve/{id}', [AdminController::class, 'approve']);
    Route::post('/admin/reject/{id}', [AdminController::class, 'reject']);
});
