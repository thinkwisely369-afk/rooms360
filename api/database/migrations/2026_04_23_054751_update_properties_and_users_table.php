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
        Schema::table('properties', function (Blueprint $table) {
            if (!Schema::hasColumn('properties', 'registration_id')) $table->string('registration_id')->unique()->nullable();
            if (!Schema::hasColumn('properties', 'owner_name')) $table->string('owner_name')->nullable();
            if (!Schema::hasColumn('properties', 'email')) $table->string('email')->nullable();
            if (!Schema::hasColumn('properties', 'phone')) $table->string('phone')->nullable();
            if (!Schema::hasColumn('properties', 'city')) $table->string('city')->nullable();
            if (!Schema::hasColumn('properties', 'district')) $table->string('district')->nullable();
            if (!Schema::hasColumn('properties', 'description')) $table->text('description')->nullable();
            if (!Schema::hasColumn('properties', 'ac_rooms')) $table->integer('ac_rooms')->default(0);
            if (!Schema::hasColumn('properties', 'non_ac_rooms')) $table->integer('non_ac_rooms')->default(0);
            if (!Schema::hasColumn('properties', 'total_rooms')) $table->integer('total_rooms')->default(0);
            if (!Schema::hasColumn('properties', 'main_image')) $table->string('main_image')->nullable();
            if (!Schema::hasColumn('properties', 'other_images')) $table->json('other_images')->nullable();
            if (!Schema::hasColumn('properties', 'gov_doc')) $table->string('gov_doc')->nullable();
            if (!Schema::hasColumn('properties', 'quality_rating')) $table->decimal('quality_rating', 3, 2)->default(0.00);
            if (!Schema::hasColumn('properties', 'agent_code')) $table->string('agent_code')->nullable();
            if (!Schema::hasColumn('properties', 'status')) $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->unsignedBigInteger('property_id')->nullable()->after('id');
            // Update role enum
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'manager', 'receptionist', 'hotel_owner') DEFAULT 'receptionist'");
        });
    }

    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn([
                'registration_id', 'owner_name', 'email', 'phone', 'city', 'district',
                'description', 'ac_rooms', 'non_ac_rooms', 'total_rooms',
                'main_image', 'other_images', 'gov_doc', 'quality_rating', 'agent_code', 'status'
            ]);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('property_id');
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'manager', 'receptionist') DEFAULT 'receptionist'");
        });
    }
};
