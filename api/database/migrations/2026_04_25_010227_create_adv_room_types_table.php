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
        Schema::create('adv_room_types', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained('properties')->onDelete('cascade');
            $table->string('name'); // standard, deluxe, suite, penthouse
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('adv_room_types');
    }
};
