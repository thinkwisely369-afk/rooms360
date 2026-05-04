<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('room_types', function (Blueprint $row) {
            $row->id();
            $row->string('name');
            $row->text('description')->nullable();
            $row->decimal('base_price', 10, 2);
            $row->integer('capacity');
            $row->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('room_types');
    }
};
