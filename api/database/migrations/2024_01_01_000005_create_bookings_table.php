<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $row) {
            $row->id();
            $row->foreignId('guest_id')->constrained()->onDelete('cascade');
            $row->foreignId('room_id')->constrained()->onDelete('cascade');
            $row->date('check_in_date');
            $row->date('check_out_date');
            $row->decimal('total_price', 12, 2);
            $row->enum('status', ['pending', 'confirmed', 'cancelled', 'checked_in', 'checked_out'])->default('pending');
            $row->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
