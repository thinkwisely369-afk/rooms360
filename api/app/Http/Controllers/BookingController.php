<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Room;
use App\Services\BookingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BookingController extends Controller
{
    protected $bookingService;

    public function __construct(BookingService $bookingService)
    {
        $this->bookingService = $bookingService;
    }

    public function index()
    {
        return response()->json(Booking::with(['guest', 'room.roomType'])->get());
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'guest_id' => 'required|exists:guests,id',
            'room_id' => 'required|exists:rooms,id',
            'check_in_date' => 'required|date|after_or_equal:today',
            'check_out_date' => 'required|date|after:check_in_date',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        // Check availability
        if (!$this->bookingService->isRoomAvailable(
            $request->room_id, 
            $request->check_in_date, 
            $request->check_out_date
        )) {
            return response()->json(['error' => 'Room is not available for selected dates.'], 409);
        }

        $room = Room::with('property', 'roomType')->find($request->room_id);
        $totalPrice = $this->bookingService->calculateTotalPrice(
            $room, 
            $request->check_in_date, 
            $request->check_out_date
        );

        $booking = Booking::create(array_merge($request->all(), [
            'total_price' => $totalPrice,
            'status' => 'pending'
        ]));

        return response()->json($booking, 201);
    }

    public function show(Booking $booking)
    {
        return response()->json($booking->load(['guest', 'room.roomType', 'payments']));
    }

    public function update(Request $request, Booking $booking)
    {
        $booking->update($request->only(['status']));
        return response()->json($booking);
    }

    public function destroy(Booking $booking)
    {
        $booking->delete();
        return response()->json(null, 204);
    }
}
