<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $row) {
            $row->id();
            $row->foreignId('booking_id')->constrained()->onDelete('cascade');
            $row->decimal('amount', 12, 2);
            $row->enum('payment_method', ['cash', 'card', 'online', 'bank_transfer']);
            $row->date('payment_date');
            $row->enum('status', ['paid', 'pending', 'failed', 'refunded'])->default('pending');
            $row->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
