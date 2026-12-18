<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerReservationController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        return Inertia::render('customer/reservations', [
            'reservations' => $user->reservations()
                ->with(['schedule.bus', 'schedule.route'])
                ->latest('created_at')
                ->get(),
        ]);
    }

    public function show(Request $request, Reservation $reservation): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $reservation = $user->reservations()
            ->with(['schedule.bus', 'schedule.route'])
            ->whereKey($reservation->getKey())
            ->firstOrFail();

        return Inertia::render('customer/reservation', [
            'reservation' => $reservation,
        ]);
    }
}
