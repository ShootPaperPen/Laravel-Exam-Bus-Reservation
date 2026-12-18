<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schedules', function (Blueprint $table) {
            $table->decimal('fare', 8, 2)->default(0)->after('available_seats');
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->unique(['schedule_id', 'seat_number']);
        });
    }

    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropUnique(['schedule_id', 'seat_number']);
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->dropColumn('fare');
        });
    }
};
