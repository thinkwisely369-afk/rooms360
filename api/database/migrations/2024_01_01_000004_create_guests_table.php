<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guests', function (Blueprint $row) {
            $row->id();
            $row->string('first_name');
            $row->string('last_name');
            $row->string('email')->unique();
            $row->string('phone');
            $row->string('nic_number')->nullable(); // Sri Lankan National Identity Card
            $row->string('passport_number')->nullable();
            $row->string('nationality')->default('Sri Lankan');
            $row->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guests');
    }
};
