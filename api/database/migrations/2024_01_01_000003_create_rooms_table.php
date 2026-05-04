<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $row) {
            $row->id();
            $row->foreignId('property_id')->constrained()->onDelete('cascade');
            $row->foreignId('room_type_id')->constrained()->onDelete('cascade');
            $row->string('room_number');
            $row->enum('status', ['available', 'occupied', 'maintenance'])->default('available');
            $row->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
