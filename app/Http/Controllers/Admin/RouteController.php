<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Route;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RouteController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/route', [
            'routes' => Route::query()->orderBy('route_name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Route::create($this->validatedRoute($request));

        return back()->with('success', 'Route created successfully.');
    }

    public function update(Request $request, Route $route): RedirectResponse
    {
        $route->update($this->validatedRoute($request));

        return back()->with('success', 'Route updated successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedRoute(Request $request): array
    {
        return $request->validate([
            'route_name' => ['required', 'string', 'max:255'],
            'departure_location' => ['required', 'string', 'max:255'],
            'destination' => ['required', 'string', 'max:255'],
            'distance' => ['required', 'integer', 'min:1'],
            'duration' => ['required', 'integer', 'min:1'],
        ]);
    }
}
