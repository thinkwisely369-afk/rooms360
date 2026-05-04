<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Check if admin already exists
        if (!User::where('email', 'admin@rooms360.lk')->exists()) {
            User::create([
                'name' => 'System Admin',
                'email' => 'admin@rooms360.lk',
                'password' => Hash::make('admin360password'),
                'role' => 'admin', // Ensure you have a 'role' column in your users table
            ]);
        }
    }
}
