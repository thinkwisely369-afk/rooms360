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
        Schema::create('adv_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained('properties')->onDelete('cascade');
            $table->foreignId('booking_id')->constrained('adv_bookings')->onDelete('cascade');
            $table->string('description');
            $table->string('category'); // room, minibar, laundry, restaurant, spa, other
            $table->integer('quantity')->default(1);
            $table->decimal('unit_price', 10, 2);
            $table->decimal('total', 10, 2);
            $table->date('date');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('adv_payments');
    }
};
