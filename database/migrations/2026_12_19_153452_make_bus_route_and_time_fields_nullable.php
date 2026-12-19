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
        Schema::table('buses', function (Blueprint $table) {
            $table->string('departure_location')->nullable()->change();
            $table->string('destination')->nullable()->change();
            $table->dateTime('departure_time')->nullable()->change();
            $table->dateTime('arrival_time')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('buses', function (Blueprint $table) {
            $table->string('departure_location')->nullable(false)->change();
            $table->string('destination')->nullable(false)->change();
            $table->dateTime('departure_time')->nullable(false)->change();
            $table->dateTime('arrival_time')->nullable(false)->change();
        });
    }
};