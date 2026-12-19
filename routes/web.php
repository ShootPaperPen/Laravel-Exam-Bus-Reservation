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
Route::get('/booking/schedules/{schedule}/seats', [BookingController::class, 'seatMapData'])
    ->middleware(['auth', 'verified', 'role:customer'])
    ->name('booking.seat-map-data');
// Legacy redirect for old /booking/seats?trip=X links
Route::get('/booking/seats', function (Request $request) {
    $trip = $request->query('trip');
    return redirect()->route('booking.index', ['trip' => $trip]);
});
Route::post('/booking', [BookingController::class, 'store'])
    ->middleware(['auth', 'verified', 'role:customer'])
    ->name('booking.store');

Route::prefix('admin')
    ->middleware(['auth', 'verified', 'role:admin,employee'])
    ->group(function () {
        Route::get('manage-buses', [BusController::class, 'index'])->name('admin.manage-buses.index');
        Route::post('manage-buses', [BusController::class, 'store'])->name('admin.manage-buses.store');
        Route::patch('manage-buses/{bus}', [BusController::class, 'update'])->name('admin.manage-buses.update');

        Route::get('manage-routes', [RouteController::class, 'index'])->name('admin.manage-routes.index');
        Route::post('manage-routes', [RouteController::class, 'store'])->name('admin.manage-routes.store');
        Route::patch('manage-routes/{route}', [RouteController::class, 'update'])->name('admin.manage-routes.update');

        Route::get('manage-schedules', [ScheduleController::class, 'index'])->name('admin.manage-schedules.index');
        Route::post('manage-schedules', [ScheduleController::class, 'store'])->name('admin.manage-schedules.store');
        Route::patch('manage-schedules/{schedule}', [ScheduleController::class, 'update'])->name('admin.manage-schedules.update');

        Route::get('manage-reservations', [ReservationController::class, 'index'])->name('admin.manage-reservations.index');
        Route::get('manage-reservations/create', [ReservationController::class, 'create'])->name('admin.manage-reservations.create');
        Route::post('manage-reservations', [ReservationController::class, 'store'])->name('admin.manage-reservations.store');
        Route::patch('manage-reservations/{reservation}', [ReservationController::class, 'update'])->name('admin.manage-reservations.update');
        Route::patch('manage-reservations/{reservation}/approve', [ReservationController::class, 'approve'])->name('admin.manage-reservations.approve');
        Route::get('schedules/{schedule}/seats', [ReservationController::class, 'seatMapData'])->name('admin.schedules.seat-map-data');
    });

Route::prefix('admin')
    ->middleware(['auth', 'verified', 'role:admin'])
    ->group(function () {
        Route::get('users', [UserController::class, 'index'])->name('admin.users.index');
        Route::post('users', [UserController::class, 'store'])->name('admin.users.store');
        Route::patch('users/{user}', [UserController::class, 'update'])->name('admin.users.update');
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
