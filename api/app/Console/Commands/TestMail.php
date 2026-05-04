<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use App\Models\User;
use App\Models\Property;
use App\Mail\HotelOwnerWelcome;

class TestMail extends Command
{
    protected $signature = 'mail:test {email}';
    protected $description = 'Send a test welcome email';

    public function handle()
    {
        $email = $this->argument('email');
        $this->info("Attempting to send test email to $email...");

        $user = new User([
            'name' => 'Test User',
            'email' => $email,
            'role' => 'hotel_owner'
        ]);

        $property = new Property([
            'hotel_name' => 'Test Hotel',
            'registration_id' => 'TST01'
        ]);

        try {
            Mail::to($email)->send(new HotelOwnerWelcome($user, $property, 'password123'));
            $this->info("Mail sent successfully!");
        } catch (\Exception $e) {
            $this->error("Failed to send mail: " . $e->getMessage());
        }
    }
}
