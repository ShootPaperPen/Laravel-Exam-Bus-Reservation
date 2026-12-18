<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/logs', [
            'logs' => AuditLog::query()
                ->with('actor:id,name,email')
                ->latest()
                ->paginate(50)
                ->through(fn (AuditLog $log) => [
                    'id' => $log->id,
                    'actor' => $log->actor?->name ?? 'Deleted user',
                    'action' => $log->action,
                    'entity' => $log->entity,
                    'entity_id' => $log->entity_id,
                    'changed_fields' => $log->changed_fields ?? [],
                    'created_at' => $log->created_at,
                ]),
        ]);
    }
}
