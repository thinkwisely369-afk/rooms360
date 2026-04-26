<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $admin = User::factory()->create([
            'name' => 'Alex Rivera',
            'email' => 'admin@grandhotel.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'hotel_name' => 'The Grand Hotel',
            'hotel_id' => 'H001',
        ]);

        $types = ['standard', 'deluxe', 'suite', 'penthouse'];
        foreach ($types as $type) {
            \App\Models\RoomType::create(['name' => $type]);
        }

        $standardId = \App\Models\RoomType::where('name', 'standard')->first()->id;
        $deluxeId = \App\Models\RoomType::where('name', 'deluxe')->first()->id;
        $suiteId = \App\Models\RoomType::where('name', 'suite')->first()->id;
        $penthouseId = \App\Models\RoomType::where('name', 'penthouse')->first()->id;

        $room101 = \App\Models\Room::create(['number' => '101', 'floor' => 1, 'room_type_id' => $standardId, 'status' => 'occupied', 'housekeeping' => 'clean', 'rate' => 120]);
        \App\Models\Room::create(['number' => '102', 'floor' => 1, 'room_type_id' => $standardId, 'status' => 'available', 'housekeeping' => 'inspected', 'rate' => 120]);
        \App\Models\Room::create(['number' => '104', 'floor' => 1, 'room_type_id' => $deluxeId, 'status' => 'occupied', 'housekeeping' => 'clean', 'rate' => 180]);
        \App\Models\Room::create(['number' => '205', 'floor' => 2, 'room_type_id' => $suiteId, 'status' => 'occupied', 'housekeeping' => 'clean', 'rate' => 320]);
        \App\Models\Room::create(['number' => '401', 'floor' => 4, 'room_type_id' => $penthouseId, 'status' => 'occupied', 'housekeeping' => 'clean', 'rate' => 550]);

        $guest1 = \App\Models\Guest::create([
            'name' => 'John Smith',
            'email' => 'john@email.com',
            'phone' => '+1-555-0101',
            'nationality' => 'US',
            'visits' => 5,
            'total_spent' => 4200,
            'last_visit' => '2026-03-28',
            'preferences' => ['High floor', 'Extra pillows'],
            'vip' => false
        ]);

        \App\Models\Booking::create([
            'guest_id' => $guest1->id,
            'room_id' => $room101->id,
            'check_in' => '2026-03-28',
            'check_out' => '2026-04-02',
            'status' => 'checked-in',
            'payment_status' => 'paid',
            'total_amount' => 600,
            'paid_amount' => 600,
            'notes' => 'Late checkout requested'
        ]);
    }
}
