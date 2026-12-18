<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Bus;
use App\Models\Reservation;
use App\Models\Route as BusRoute;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        if ($user->role === UserRole::Customer) {
            return Inertia::render('customer/dashboard', [
                'reservations' => $user->reservations()
                    ->with(['schedule.bus', 'schedule.route'])
                    ->latest('created_at')
                    ->take(5)
                    ->get(),
            ]);
        }

        return Inertia::render('dashboard', [
            'stats' => [
                'reservations' => Reservation::count(),
                'buses' => Bus::count(),
                'routes' => BusRoute::count(),
                'upcomingTrips' => Schedule::query()
                    ->whereDate('departure_date', '>=', now()->toDateString())
                    ->count(),
            ],
            'latestReservations' => Reservation::query()
                ->latest('created_at')
                ->take(6)
                ->get([
                    'reservation_id',
                    'passenger_name',
                    'schedule_id',
                    'reservation_date',
                    'status',
                ]),
        ]);
    }
}
