<?php

namespace App\Http\Controllers;

use App\Models\Room;
use App\Models\RoomType;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    private function formatRoom(Room $room): array
    {
        $activeBooking = $room->bookings->first();
        return [
            'id'          => (string) $room->id,
            'number'      => $room->number,
            'floor'       => $room->floor,
            'type'        => $room->roomType->name,
            'status'      => $room->status,
            'housekeeping'=> $room->housekeeping,
            'guest'       => $activeBooking ? $activeBooking->guest->name : null,
            'checkIn'     => $activeBooking ? $activeBooking->check_in : null,
            'checkOut'    => $activeBooking ? $activeBooking->check_out : null,
            'rate'        => (float) $room->rate,
        ];
    }

    public function index()
    {
        $rooms = Room::with(['roomType', 'bookings' => fn($q) => $q->where('status', 'checked-in'), 'bookings.guest'])->get();
        return $rooms->map(fn($room) => $this->formatRoom($room));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'number'       => 'required|string|unique:rooms,number',
            'floor'        => 'required|integer|min:1',
            'type'         => 'required|in:standard,deluxe,suite,penthouse',
            'status'       => 'required|in:available,occupied,reserved,maintenance',
            'housekeeping' => 'required|in:clean,dirty,inspected',
            'rate'         => 'required|numeric|min:0',
        ]);

        $roomType = RoomType::where('name', $data['type'])->firstOrFail();

        $room = Room::create([
            'number'       => $data['number'],
            'floor'        => $data['floor'],
            'room_type_id' => $roomType->id,
            'status'       => $data['status'],
            'housekeeping' => $data['housekeeping'],
            'rate'         => $data['rate'],
        ]);

        $room->load(['roomType', 'bookings']);
        return response()->json($this->formatRoom($room), 201);
    }

    public function update(Request $request, Room $room)
    {
        $data = $request->validate([
            'number'       => 'required|string|unique:rooms,number,' . $room->id,
            'floor'        => 'required|integer|min:1',
            'type'         => 'required|in:standard,deluxe,suite,penthouse',
            'status'       => 'required|in:available,occupied,reserved,maintenance',
            'housekeeping' => 'required|in:clean,dirty,inspected',
            'rate'         => 'required|numeric|min:0',
        ]);

        $roomType = RoomType::where('name', $data['type'])->firstOrFail();

        $room->update([
            'number'       => $data['number'],
            'floor'        => $data['floor'],
            'room_type_id' => $roomType->id,
            'status'       => $data['status'],
            'housekeeping' => $data['housekeeping'],
            'rate'         => $data['rate'],
        ]);

        $room->load(['roomType', 'bookings' => fn($q) => $q->where('status', 'checked-in'), 'bookings.guest']);
        return response()->json($this->formatRoom($room));
    }

    public function destroy(Room $room)
    {
        if ($room->bookings()->whereIn('status', ['confirmed', 'checked-in'])->exists()) {
            return response()->json(['message' => 'Cannot delete a room with active bookings.'], 422);
        }
        $room->delete();
        return response()->noContent();
    }
}
