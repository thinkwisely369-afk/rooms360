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
        Schema::create('adv_rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained('properties')->onDelete('cascade');
            $table->string('number');
            $table->integer('floor');
            $table->foreignId('room_type_id')->constrained('adv_room_types')->onDelete('cascade');
            $table->string('status'); // available, occupied, reserved, maintenance
            $table->string('housekeeping'); // clean, dirty, inspected
            $table->decimal('rate', 10, 2);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('adv_rooms');
    }
};
