<?php

namespace App\Models\Concerns;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

trait Auditable
{
    protected static function bootAuditable(): void
    {
        static::created(fn (Model $model) => static::writeAuditLog($model, 'created'));
        static::updated(fn (Model $model) => static::writeAuditLog($model, 'updated'));
        static::deleted(fn (Model $model) => static::writeAuditLog($model, 'deleted'));
    }

    private static function writeAuditLog(Model $model, string $action): void
    {
        $actorId = Auth::id();

        if ($actorId === null) {
            return;
        }

        $sensitiveFields = ['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes'];
        $changedFields = array_values(array_diff(array_keys($model->getChanges()), $sensitiveFields));

        AuditLog::query()->create([
            'actor_id' => $actorId,
            'action' => $action,
            'entity' => class_basename($model),
            'entity_id' => (string) $model->getKey(),
            'changed_fields' => $changedFields,
        ]);
    }
}
