<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\BusController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\ReservationController;
use App\Http\Controllers\Admin\RouteController;
use App\Http\Controllers\Admin\ScheduleController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::get('/booking', [BookingController::class, 'index'])->name('booking.index');
Route::get('/booking/seats', [BookingController::class, 'seats'])
    ->middleware(['auth', 'verified', 'role:customer'])
    ->name('booking.seats');
Route::post('/booking', [BookingController::class, 'store'])
    ->middleware(['auth', 'verified', 'role:customer', 'throttle:10,1'])
    ->name('booking.store');

Route::prefix('admin')
    ->middleware(['auth', 'verified', 'role:admin,employee'])
    ->group(function () {
        Route::get('manage-buses', [BusController::class, 'index'])->name('admin.manage-buses.index');
        Route::post('manage-buses', [BusController::class, 'store'])->name('admin.manage-buses.store');
        Route::patch('manage-buses/{bus}', [BusController::class, 'update'])->name('admin.manage-buses.update');
        Route::delete('manage-buses/{bus}', [BusController::class, 'destroy'])->name('admin.manage-buses.destroy');

        Route::get('manage-routes', [RouteController::class, 'index'])->name('admin.manage-routes.index');
        Route::post('manage-routes', [RouteController::class, 'store'])->name('admin.manage-routes.store');
        Route::patch('manage-routes/{route}', [RouteController::class, 'update'])->name('admin.manage-routes.update');
        Route::delete('manage-routes/{route}', [RouteController::class, 'destroy'])->name('admin.manage-routes.destroy');

        Route::get('manage-schedules', [ScheduleController::class, 'index'])->name('admin.manage-schedules.index');
        Route::post('manage-schedules', [ScheduleController::class, 'store'])->name('admin.manage-schedules.store');
        Route::patch('manage-schedules/{schedule}', [ScheduleController::class, 'update'])->name('admin.manage-schedules.update');
        Route::delete('manage-schedules/{schedule}', [ScheduleController::class, 'destroy'])->name('admin.manage-schedules.destroy');

        Route::get('manage-reservations', [ReservationController::class, 'index'])->name('admin.manage-reservations.index');
        Route::get('manage-reservations/create', [ReservationController::class, 'create'])->name('admin.manage-reservations.create');
        Route::post('manage-reservations', [ReservationController::class, 'store'])->name('admin.manage-reservations.store');
        Route::patch('manage-reservations/{reservation}', [ReservationController::class, 'update'])->name('admin.manage-reservations.update');
        Route::patch('manage-reservations/{reservation}/approve', [ReservationController::class, 'approve'])->name('admin.manage-reservations.approve');
        Route::patch('manage-reservations/{reservation}/cancel', [ReservationController::class, 'cancel'])->name('admin.manage-reservations.cancel');
        Route::delete('manage-reservations/{reservation}', [ReservationController::class, 'destroy'])->name('admin.manage-reservations.destroy');
        Route::get('schedules/{schedule}/seats', [ReservationController::class, 'seatMapData'])->name('admin.schedules.seat-map-data');
    });

Route::prefix('admin')
    ->middleware(['auth', 'verified', 'role:admin'])
    ->group(function () {
        Route::get('users', [UserController::class, 'index'])->name('admin.users.index');
        Route::post('users', [UserController::class, 'store'])->name('admin.users.store');
        Route::patch('users/{user}', [UserController::class, 'update'])->name('admin.users.update');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('admin.users.destroy');
        Route::post('users/{user}/restore', [UserController::class, 'restore'])->name('admin.users.restore');

        Route::post('manage-buses/{bus}/restore', [BusController::class, 'restore'])->name('admin.manage-buses.restore');
        Route::post('manage-routes/{route}/restore', [RouteController::class, 'restore'])->name('admin.manage-routes.restore');
        Route::post('manage-schedules/{schedule}/restore', [ScheduleController::class, 'restore'])->name('admin.manage-schedules.restore');
        Route::post('manage-reservations/{reservation}/restore', [ReservationController::class, 'restore'])->name('admin.manage-reservations.restore');

        Route::get('logs', [AuditLogController::class, 'index'])->name('admin.logs.index');
    });

Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::get('/my-reservations', [\App\Http\Controllers\CustomerReservationController::class, 'index'])
    ->middleware(['auth', 'verified', 'role:customer'])
    ->name('customer.reservations.index');

Route::get('/my-reservations/{reservation}', [\App\Http\Controllers\CustomerReservationController::class, 'show'])
    ->middleware(['auth', 'verified', 'role:customer'])
    ->name('customer.reservations.show');

require __DIR__.'/settings.php';
