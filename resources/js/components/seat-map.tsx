import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SeatMapProps {
    seatingCapacity: number;
    occupiedSeats: number[];
    selectedSeat: number | null;
    onSelect: (seat: number) => void;
    disabled?: boolean;
    loading?: boolean;
}

function getSeatPosition(seatNumber: number): 'Window' | 'Aisle' {
    const pos = (seatNumber - 1) % 4;
    return pos === 0 || pos === 3 ? 'Window' : 'Aisle';
}

export function SeatMap({
    seatingCapacity,
    occupiedSeats,
    selectedSeat,
    onSelect,
    disabled = false,
    loading = false,
}: SeatMapProps) {
    const totalRows = Math.ceil(seatingCapacity / 4);
    const seatRows: (number | null)[][] = Array.from(
        { length: totalRows },
        (_, row) => {
            const seats = [row * 4 + 1, row * 4 + 2, row * 4 + 3, row * 4 + 4];
            return seats.map((seat) =>
                seat > seatingCapacity ? null : seat
            );
        }
    );

    const occupiedSet = new Set(occupiedSeats);
    const availableCount = seatingCapacity - occupiedSeats.length;

    return (
        <div className="space-y-4">
            {/* Header with legend and available count */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-3 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1.5">
                        <span className="size-3 rounded border border-slate-300 bg-white" />
                        Available
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="size-3 rounded bg-primary" />
                        Selected
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="size-3 rounded bg-slate-200" />
                        Occupied
                    </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    {availableCount} seats available
                </span>
            </div>

            {/* Seat map */}
            <div className="mx-auto max-w-[330px] rounded-[30px] border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <div className="mb-5 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-slate-400 ring-1 ring-slate-100">
                    <span className="text-[10px] font-semibold tracking-widest uppercase">
                        Front of bus
                    </span>
                    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2v20M17 7l-5 5-5-5" />
                    </svg>
                </div>

                <div className="space-y-3">
                    {seatRows.map((row, rowIndex) => (
                        <div
                            key={rowIndex}
                            className="grid grid-cols-6 items-center justify-items-center gap-3"
                        >
                            {/* Row number */}
                            <span className="text-[9px] text-slate-300 col-span-1">
                                {rowIndex + 1}
                            </span>

                            {/* Seat 1 (Window) */}
                            {row[0] !== null ? (
                                <SeatButton
                                    seat={row[0]}
                                    isOccupied={occupiedSet.has(row[0])}
                                    isSelected={selectedSeat === row[0]}
                                    onSelect={onSelect}
                                    disabled={disabled || loading}
                                    position="Window"
                                />
                            ) : (
                                <span className="h-10 w-11 col-span-1" aria-hidden="true" />
                            )}

                            {/* Seat 2 (Aisle) */}
                            {row[1] !== null ? (
                                <SeatButton
                                    seat={row[1]}
                                    isOccupied={occupiedSet.has(row[1])}
                                    isSelected={selectedSeat === row[1]}
                                    onSelect={onSelect}
                                    disabled={disabled || loading}
                                    position="Aisle"
                                />
                            ) : (
                                <span className="h-10 w-11 col-span-1" aria-hidden="true" />
                            )}

                            {/* Aisle spacer */}
                            <span className="text-[9px] text-slate-300 col-span-1" aria-hidden="true">
                                {rowIndex + 1}
                            </span>

                            {/* Seat 3 (Aisle) */}
                            {row[2] !== null ? (
                                <SeatButton
                                    seat={row[2]}
                                    isOccupied={occupiedSet.has(row[2])}
                                    isSelected={selectedSeat === row[2]}
                                    onSelect={onSelect}
                                    disabled={disabled || loading}
                                    position="Aisle"
                                />
                            ) : (
                                <span className="h-10 w-11 col-span-1" aria-hidden="true" />
                            )}

                            {/* Seat 4 (Window) */}
                            {row[3] !== null ? (
                                <SeatButton
                                    seat={row[3]}
                                    isOccupied={occupiedSet.has(row[3])}
                                    isSelected={selectedSeat === row[3]}
                                    onSelect={onSelect}
                                    disabled={disabled || loading}
                                    position="Window"
                                />
                            ) : (
                                <span className="h-10 w-11 col-span-1" aria-hidden="true" />
                            )}
                        </div>
                    ))}
                </div>

                <p className="mt-5 border-t border-slate-200 pt-4 text-center text-[10px] text-slate-400">
                    Rear of bus
                </p>
            </div>

            {/* Selected seat summary strip */}
            {selectedSeat !== null && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-[11px] leading-5 text-emerald-800">
                    <Check className="size-3.5 shrink-0" />
                    Seat <strong>{selectedSeat}</strong> selected ·{' '}
                    <strong>{getSeatPosition(selectedSeat)}</strong>
                </div>
            )}
        </div>
    );
}

interface SeatButtonProps {
    seat: number;
    isOccupied: boolean;
    isSelected: boolean;
    onSelect: (seat: number) => void;
    disabled: boolean;
    position: 'Window' | 'Aisle';
}

function SeatButton({
    seat,
    isOccupied,
    isSelected,
    onSelect,
    disabled,
    position,
}: SeatButtonProps) {
    return (
        <button
            type="button"
            disabled={isOccupied || disabled}
            aria-pressed={isSelected}
            aria-label={`Seat ${seat}${isOccupied ? ', occupied' : ''} · ${position}`}
            onClick={() => !isOccupied && !disabled && onSelect(seat)}
            className={cn(
                'flex h-10 w-11 flex-col items-center justify-center rounded-lg border text-[10px] font-semibold transition',
                isOccupied
                    ? 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
                    : isSelected
                      ? 'border-primary bg-primary text-white shadow-md shadow-emerald-900/20'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-primary hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50'
            )}
        >
            {isSelected ? <Check className="size-3.5" /> : seat}
        </button>
    );
}