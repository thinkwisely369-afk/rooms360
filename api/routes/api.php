<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\GuestController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\PropertyController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/login', fn() => response()->json(['message' => 'Unauthenticated.'], 401))->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::get('/properties', [PropertyController::class, 'index']);
Route::post('/properties/register', [PropertyController::class, 'store']);
Route::get('/verify-agent/{agentCode}', [PropertyController::class, 'verifyAgent']);
Route::get('/properties/{id}/reviews', [ReviewController::class, 'index']);
Route::post('/properties/{id}/reviews', [ReviewController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::get('/property/affiliate', [PropertyController::class, 'getAffiliate']);

    // Admin Routes
    Route::prefix('admin')->group(function () {
        Route::get('/user', function (Request $request) {
            return $request->user();
        });
        Route::get('/properties/pending', [AdminController::class, 'getPendingProperties']);
        Route::post('/properties/{id}/approve', [AdminController::class, 'approveProperty']);
        Route::post('/properties/{id}/reject', [AdminController::class, 'rejectProperty']);
        Route::delete('/properties/{id}', [AdminController::class, 'deleteProperty']);
        Route::get('/properties', [AdminController::class, 'getAllProperties']);
    });

    Route::apiResource('rooms', RoomController::class);
    Route::apiResource('bookings', BookingController::class);
    Route::apiResource('guests', GuestController::class);
    Route::apiResource('properties', PropertyController::class)->only(['show', 'update', 'destroy']);
});
