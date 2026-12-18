<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $bus_id
 * @property int $bus_number
 * @property int $seating_capacity
 * @property string $driver_name
 * @property string $departure_location
 * @property string $destination
 * @property string $departure_time
 * @property string $arrival_time
 */
class Bus extends Model
{
    use Auditable;

    protected $table = 'buses';

    protected $primaryKey = 'bus_id';

    protected $fillable = [
        'bus_number',
        'seating_capacity',
        'driver_name',
        'departure_location',
        'destination',
        'departure_time',
        'arrival_time',
        'created_at',
        'updated_at',
    ];

    /** @return HasMany<Schedule, $this> */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'bus_id', 'bus_id');
    }
}
