<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search    = $request->string('search')->trim()->value();
        $sort      = in_array($request->input('sort'), ['name', 'email', 'role', 'created_at']) ? $request->input('sort') : 'name';
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';

        $trashed = [];
        if ($request->user()->role?->value === 'admin') {
            $trashed = User::onlyTrashed()->orderBy('name')->get(['id', 'name', 'email', 'role', 'deleted_at'])->toArray();
        }

        $users = User::query()
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('role', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->through(fn (User $user) => [
                'id'         => $user->id,
                'name'       => $user->name,
                'email'      => $user->email,
                'role'       => $user->role->value,
                'created_at' => $user->created_at,
            ])
            ->withQueryString();

        return Inertia::render('admin/users', [
            'users'       => $users,
            'roles'       => array_map(
                fn (UserRole $role) => ['value' => $role->value, 'label' => ucfirst($role->value)],
                UserRole::cases(),
            ),
            'trashedUsers'=> $trashed,
            'filters'     => ['search' => $search, 'sort' => $sort, 'direction' => $direction],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'email', 'max:255', Rule::unique('users', 'email')->withoutTrashed()],
            'role'     => ['required', Rule::enum(UserRole::class)],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        User::create([
            'name'              => $validated['name'],
            'email'             => $validated['email'],
            'role'              => $validated['role'],
            'password'          => Hash::make($validated['password']),
            'email_verified_at' => now(),
        ]);

        return back()->with('success', 'User created successfully.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)->withoutTrashed()],
            'role'     => ['required', Rule::enum(UserRole::class)],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ]);

        $newRole = UserRole::from($validated['role']);

        if ($user->is($request->user()) && $newRole !== UserRole::Admin) {
            throw ValidationException::withMessages([
                'role' => 'You cannot remove your own administrator role.',
            ]);
        }

        if ($user->role === UserRole::Admin && $newRole !== UserRole::Admin && User::where('role', UserRole::Admin->value)->whereNull('deleted_at')->count() === 1) {
            throw ValidationException::withMessages([
                'role' => 'The system must keep at least one administrator.',
            ]);
        }

        $user->fill([
            'name'  => $validated['name'],
            'email' => $validated['email'],
            'role'  => $newRole,
        ]);

        if ($validated['password'] ?? null) {
            $user->password = $validated['password'];
        }

        $user->save();

        return back()->with('success', 'User updated successfully.');
    }

    public function destroy(User $user, Request $request): RedirectResponse
    {
        $currentUser = $request->user();

        if ($user->is($currentUser)) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        if ($user->role === UserRole::Admin && User::where('role', UserRole::Admin->value)->whereNull('deleted_at')->count() === 1) {
            return back()->with('error', 'The system must keep at least one administrator.');
        }

        $user->delete();

        return back()->with('success', 'User moved to trash.');
    }

    public function restore(Request $request, int $user_id): RedirectResponse
    {
        $user = User::withTrashed()->findOrFail($user_id);

        if (User::where('email', $user->email)->whereNull('deleted_at')->exists()) {
            return back()->with('error', 'Cannot restore: an active user already uses this email.');
        }

        $user->restore();

        return back()->with('success', 'User restored successfully.');
    }
}
