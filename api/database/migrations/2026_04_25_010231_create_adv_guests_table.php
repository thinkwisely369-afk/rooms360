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
        Schema::create('adv_guests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained('properties')->onDelete('cascade');
            $table->string('name');
            $table->string('email');
            $table->string('phone');
            $table->string('nationality')->nullable();
            $table->integer('visits')->default(0);
            $table->decimal('total_spent', 10, 2)->default(0);
            $table->date('last_visit')->nullable();
            $table->json('preferences')->nullable();
            $table->boolean('vip')->default(false);
            $table->timestamps();

            $table->unique(['email', 'hotel_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('adv_guests');
    }
};
