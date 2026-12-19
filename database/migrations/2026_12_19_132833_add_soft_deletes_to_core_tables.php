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
        // Ensure schedule_id has a plain index before dropping composite unique
        if (!Schema::hasIndex('reservations', 'reservations_schedule_id_index')) {
            Schema::table('reservations', function (Blueprint $table) {
                $table->index('schedule_id');
            });
        }

        // Drop existing unique indexes that would conflict with soft deletes
        Schema::table('buses', function (Blueprint $table) {
            $table->dropUnique('buses_bus_number_unique');
            $table->softDeletes()->index();
        });

        Schema::table('routes', function (Blueprint $table) {
            $table->softDeletes()->index();
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->softDeletes()->index();
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->dropUnique('reservations_schedule_id_seat_number_unique');
            $table->softDeletes()->index();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_email_unique');
            $table->softDeletes()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('buses', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->unique('bus_number');
        });

        Schema::table('routes', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->unique(['schedule_id', 'seat_number']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->unique('email');
        });

        // Drop the plain index on schedule_id if we added it
        if (Schema::hasIndex('reservations', 'reservations_schedule_id_index')) {
            Schema::table('reservations', function (Blueprint $table) {
                $table->dropIndex('reservations_schedule_id_index');
            });
        }
    }
};