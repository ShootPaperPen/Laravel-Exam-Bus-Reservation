<h1>
    {{ $reservation->status === 'confirmed' ? 'Reservation confirmed' : 'Reservation request received' }}
</h1>

<p>Hello {{ $reservation->passenger_name }},</p>

<p>
    @if ($reservation->status === 'confirmed')
        Your bus reservation has been confirmed. Here are the trip details:
    @else
        Your seat is being held while an employee reviews your reservation request. We will email you when it is approved.
    @endif
</p>

<ul>
    <li>Reservation: #{{ $reservation->reservation_id }}</li>
    <li>Route: {{ $reservation->schedule->route->departure_location }} to {{ $reservation->schedule->route->destination }}</li>
    <li>Bus: {{ $reservation->schedule->bus->bus_number }}</li>
    <li>Departure: {{ \Illuminate\Support\Carbon::parse($reservation->schedule->departure_date)->format('F j, Y') }}
        at {{ \Illuminate\Support\Carbon::parse($reservation->schedule->departure_time)->format('g:i A') }}</li>
    <li>Seat: {{ $reservation->seat_number }}</li>
    <li>Fare: {{ number_format((float) $reservation->schedule->fare, 2) }}</li>
</ul>
