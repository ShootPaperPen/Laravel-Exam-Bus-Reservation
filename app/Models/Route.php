<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $route_id
 * @property string $route_name
 * @property string $departure_location
 * @property string $destination
 * @property int $distance
 * @property int $duration
 */
class Route extends Model
{
    use Auditable, SoftDeletes;

    protected $table = 'routes';

    protected $primaryKey = 'route_id';

    protected $fillable = [
        'route_name',
        'departure_location',
        'destination',
        'distance',
        'duration',
        'created_at',
        'updated_at',
    ];

    /** @return HasMany<Schedule, $this> */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'route_id', 'route_id');
    }
}
