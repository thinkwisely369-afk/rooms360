<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('adv_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained('properties')->onDelete('cascade');
            $table->foreignId('guest_id')->constrained('adv_guests')->onDelete('cascade');
            $table->foreignId('room_id')->constrained('adv_rooms')->onDelete('cascade');
            $table->date('check_in');
            $table->date('check_out');
            $table->string('status'); // confirmed, checked-in, checked-out, cancelled
            $table->string('payment_status'); // paid, partial, pending
            $table->decimal('total_amount', 10, 2);
            $table->decimal('paid_amount', 10, 2)->default(0);
            $table->text('notes')->nullable();
            $table->string('agent_code')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('adv_bookings');
    }
};
