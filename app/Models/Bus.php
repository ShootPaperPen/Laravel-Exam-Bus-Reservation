<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $bus_id
 * @property int $bus_number
 * @property int $seating_capacity
 * @property string $driver_name
 * @property string|null $departure_location
 * @property string|null $destination
 * @property string|null $departure_time
 * @property string|null $arrival_time
 * @property-read Schedule|null $nextSchedule
 */
class Bus extends Model
{
    use Auditable, SoftDeletes;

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

    /** @return HasOne<Schedule, $this> */
    public function nextSchedule(): HasOne
    {
        return $this->hasOne(Schedule::class, 'bus_id', 'bus_id')
            ->where('departure_date', '>=', today())
            ->whereHas('route', fn ($q) => $q->whereNull('deleted_at'))
            ->orderBy('departure_date')
            ->orderBy('departure_time');
    }
}
