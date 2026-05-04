<?php

namespace App\Features\AdvancedBooking\Controllers;

use App\Http\Controllers\Controller;
use App\Features\AdvancedBooking\Models\Room;
use App\Features\AdvancedBooking\Models\RoomType;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoomController extends Controller
{
    private function formatRoom(Room $room): array
    {
        $activeBooking = $room->bookings->where('status', 'checked-in')->first();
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

    public function index(Request $request)
    {
        $hotelId = $request->user()->property_id;
        $rooms = Room::where('hotel_id', $hotelId)
            ->with(['roomType', 'bookings' => fn($q) => $q->where('status', 'checked-in'), 'bookings.guest'])
            ->get();
        return $rooms->map(fn($room) => $this->formatRoom($room));
    }

    public function store(Request $request)
    {
        $hotelId = $request->user()->property_id;
        $data = $request->validate([
            'number'       => [
                'required',
                'string',
                Rule::unique('adv_rooms')->where(fn ($query) => $query->where('hotel_id', $hotelId)),
            ],
            'floor'        => 'required|integer|min:1',
            'type'         => 'required|in:standard,deluxe,suite,penthouse',
            'status'       => 'required|in:available,occupied,reserved,maintenance',
            'housekeeping' => 'required|in:clean,dirty,inspected',
            'rate'         => 'required|numeric|min:0',
        ]);

        $roomType = RoomType::where('hotel_id', $hotelId)
            ->where('name', $data['type'])
            ->firstOrCreate([
                'hotel_id' => $hotelId,
                'name' => $data['type']
            ]);

        $room = Room::create([
            'hotel_id'     => $hotelId,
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
        $hotelId = $request->user()->property_id;
        if ($room->hotel_id !== $hotelId) abort(403);

        $data = $request->validate([
            'number'       => [
                'required',
                'string',
                Rule::unique('adv_rooms')->where(fn ($query) => $query->where('hotel_id', $hotelId))->ignore($room->id),
            ],
            'floor'        => 'required|integer|min:1',
            'type'         => 'required|in:standard,deluxe,suite,penthouse',
            'status'       => 'required|in:available,occupied,reserved,maintenance',
            'housekeeping' => 'required|in:clean,dirty,inspected',
            'rate'         => 'required|numeric|min:0',
        ]);

        $roomType = RoomType::where('hotel_id', $hotelId)
            ->where('name', $data['type'])
            ->firstOrCreate([
                'hotel_id' => $hotelId,
                'name' => $data['type']
            ]);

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

    public function destroy(Request $request, Room $room)
    {
        $hotelId = $request->user()->property_id;
        if ($room->hotel_id !== $hotelId) abort(403);

        if ($room->bookings()->whereIn('status', ['confirmed', 'checked-in'])->exists()) {
            return response()->json(['message' => 'Cannot delete a room with active bookings.'], 422);
        }
        $room->delete();
        return response()->noContent();
    }
}
