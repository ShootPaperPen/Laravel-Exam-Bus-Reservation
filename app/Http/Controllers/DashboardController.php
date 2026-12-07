<?php

namespace App\Http\Controllers;

use App\Models\TeamInvitation;
use App\Models\Bus;
use App\Models\Reservation;
use App\Models\Route as BusRoute;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $email = strtolower($request->user()->email);

        $pendingInvitations = TeamInvitation::query()
            ->with(['inviter', 'team'])
            ->whereRaw('LOWER(email) = ?', [$email])
            ->whereNull('accepted_at')
            ->where(fn ($query) => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>=', now()))
            ->latest()
            ->get()
            ->map(fn (TeamInvitation $invitation) => [
                'code' => $invitation->code,
                'inviterName' => $invitation->inviter->name,
                'team' => [
                    'name' => $invitation->team->name,
                    'slug' => $invitation->team->slug,
                ],
            ]);

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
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
