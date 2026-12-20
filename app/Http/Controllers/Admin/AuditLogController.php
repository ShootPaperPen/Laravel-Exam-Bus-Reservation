<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $sort = in_array($request->input('sort'), ['created_at', 'action', 'entity']) ? $request->input('sort') : 'created_at';
        $direction = $request->input('direction') === 'asc' ? 'asc' : 'desc';

        $logs = AuditLog::query()
            ->with('actor:id,name,email')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search){
                    $query->where('action', 'like', "%{$search}")
                      ->orWhere('entity', 'like', "%{$search}%")
                      ->orWhereHas('actor', fn ($query) => $query->where('name', 'like', "%{$search}%"));
                });
            })
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->through(fn (AuditLog $log) => [
                'id'             => $log->id,
                'actor'          => $log->actor?->name ?? 'Deleted user',
                'action'         => $log->action,
                'entity'         => $log->entity,
                'entity_id'      => $log->entity_id,
                'changed_fields' => $log->changed_fields ?? [],
                'created_at'     => $log->created_at,
            ])
            ->withQueryString();

        $filters = [
            'search' => $search,
            'sort' => $sort,
            'direction' => $direction
        ];

        return Inertia::render('admin/logs', 
            compact('logs', 'filters')
        );
    }
}
