<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $reservation_id
 * @property int $schedule_id
 * @property int|null $user_id
 * @property string $passenger_name
 * @property string $contact_information
 * @property int $seat_number
 * @property string $reservation_date
 * @property string $status
 * @property-read Schedule $schedule
 * @property-read User|null $user
 */
class Reservation extends Model
{
    use Auditable, SoftDeletes;

    protected $table = 'reservations';

    protected $primaryKey = 'reservation_id';

    protected $fillable = [
        'schedule_id',
        'user_id',
        'passenger_name',
        'contact_information',
        'seat_number',
        'reservation_date',
        'status',
        'created_at',
        'updated_at',
    ];

    /** @return BelongsTo<Schedule, $this> */
    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class, 'schedule_id', 'schedule_id')->withTrashed();
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class)->withTrashed();
    }
}
