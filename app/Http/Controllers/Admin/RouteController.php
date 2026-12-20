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
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $sort = in_array($request->input('sort'), ['route_name', 'departure_location', 'destination', 'distance', 'duration']) ? $request->input('sort') : 'route_name';
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';

        $trashedRoutes = [];
        if ($request->user()->role?->value === 'admin') {
            $trashedRoutes = Route::onlyTrashed()->orderBy('route_name')->get(['route_id', 'route_name', 'deleted_at'])->toArray();
        }

        $routes = Route::query()
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('route_name', 'like', "%{$search}%")
                        ->orWhere('departure_location', 'like', "%{$search}%")
                        ->orWhere('destination', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->withQueryString();

        $filters = [
            'search' => $search, 
            'sort' => $sort, 
            'direction' => $direction
        ];

        return Inertia::render('admin/route', compact('routes', 'trashedRoutes', 'filters'));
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

    public function destroy(Route $route): RedirectResponse
    {
        if ($route->schedules()->exists()) {
            return back()->with('error', 'Cannot delete route: it has associated schedules. Remove or reassign schedules first.');
        }

        $route->delete();

        return back()->with('success', 'Route moved to trash.');
    }

    public function restore(Request $request, int $route_id): RedirectResponse
    {
        $route = Route::withTrashed()->findOrFail($route_id);

        $route->restore();

        return back()->with('success', 'Route restored successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedRoute(Request $request): array
    {
        return $request->validate([
            'route_name'        => ['required', 'string', 'max:255'],
            'departure_location'=> ['required', 'string', 'max:255'],
            'destination'       => ['required', 'string', 'max:255'],
            'distance'          => ['required', 'integer', 'min:1'],
            'duration'          => ['required', 'integer', 'min:1'],
        ]);
    }
}
