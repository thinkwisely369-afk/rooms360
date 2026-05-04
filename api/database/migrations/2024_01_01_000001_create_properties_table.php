<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $row) {
            $row->id();
            $row->string('name');
            $row->string('address');
            $row->string('registration_info')->nullable();
            $row->decimal('service_charge_pct', 5, 2)->default(10.00);
            $row->decimal('tourism_levy_pct', 5, 2)->default(1.00);
            $row->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
