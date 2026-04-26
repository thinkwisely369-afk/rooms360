<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\LogoController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\GuestController;
use App\Http\Controllers\AnalyticsController;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        $user = $request->user();
        return [
            'id'        => (string) $user->id,
            'name'      => $user->name,
            'email'     => $user->email,
            'role'      => $user->role,
            'hotelName' => $user->hotel_name,
            'hotelId'   => $user->hotel_id,
            'logoUrl'   => $user->logo_path
                            ? \Illuminate\Support\Facades\Storage::disk('public')->url($user->logo_path)
                            : null,
        ];
    });

    Route::post('/logo', [LogoController::class, 'upload']);
    Route::delete('/logo', [LogoController::class, 'remove']);

    Route::get('/rooms', [RoomController::class, 'index']);
    Route::post('/rooms', [RoomController::class, 'store']);
    Route::put('/rooms/{room}', [RoomController::class, 'update']);
    Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);
    Route::get('/reservations', [BookingController::class, 'index']);
    Route::get('/guests', [GuestController::class, 'index']);
    Route::get('/analytics', [AnalyticsController::class, 'index']);
});
