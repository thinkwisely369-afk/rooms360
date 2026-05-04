<?php

namespace Database\Seeders;

use App\Models\Property;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use App\Models\Guest;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SampleDataSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Admin User
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@staysync.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // 2. Create Property
        $property = Property::create([
            'name' => 'River Edge Guest House',
            'address' => '123 River Road, Kandy, Sri Lanka',
            'registration_info' => 'SLTDA/GHS/2024/001',
            'service_charge_pct' => 10,
            'tourism_levy_pct' => 1,
        ]);

        // 3. Create Room Types
        $deluxe = RoomType::create([
            'name' => 'Deluxe Double',
            'description' => 'Spacious room with river view',
            'base_price' => 7500.00,
            'capacity' => 2,
        ]);

        $standard = RoomType::create([
            'name' => 'Standard Single',
            'description' => 'Comfortable room for solo travelers',
            'base_price' => 4500.00,
            'capacity' => 1,
        ]);

        // 4. Create 5 Rooms
        Room::create(['property_id' => $property->id, 'room_type_id' => $deluxe->id, 'room_number' => '101', 'status' => 'available']);
        Room::create(['property_id' => $property->id, 'room_type_id' => $deluxe->id, 'room_number' => '102', 'status' => 'available']);
        Room::create(['property_id' => $property->id, 'room_type_id' => $standard->id, 'room_number' => '201', 'status' => 'available']);
        Room::create(['property_id' => $property->id, 'room_type_id' => $standard->id, 'room_number' => '202', 'status' => 'available']);
        Room::create(['property_id' => $property->id, 'room_type_id' => $standard->id, 'room_number' => '203', 'status' => 'maintenance']);

        // 5. Create a Sample Guest
        Guest::create([
            'first_name' => 'John',
            'last_name' => 'Doe',
            'email' => 'john@example.com',
            'phone' => '0712345678',
            'nic_number' => '199012345678',
            'nationality' => 'Sri Lankan',
        ]);
    }
}
