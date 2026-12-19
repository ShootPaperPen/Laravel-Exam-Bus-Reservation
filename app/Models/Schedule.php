<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $schedule_id
 * @property int $bus_id
 * @property int $route_id
 * @property string $departure_date
 * @property string $departure_time
 * @property int $available_seats
 * @property numeric-string $fare
 * @property-read Bus $bus
 * @property-read Route $route
 */
class Schedule extends Model
{
    use Auditable, SoftDeletes;

    protected $table = 'schedules';

    protected $primaryKey = 'schedule_id';

    protected $fillable = [
        'bus_id',
        'route_id',
        'departure_date',
        'departure_time',
        'available_seats',
        'fare',
        'created_at',
        'updated_at',
    ];

    /** @return BelongsTo<Bus, $this> */
    public function bus(): BelongsTo
    {
        return $this->belongsTo(Bus::class, 'bus_id', 'bus_id')->withTrashed();
    }

    /** @return BelongsTo<Route, $this> */
    public function route(): BelongsTo
    {
        return $this->belongsTo(Route::class, 'route_id', 'route_id')->withTrashed();
    }

    /** @return HasMany<Reservation, $this> */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'schedule_id', 'schedule_id');
    }
}
