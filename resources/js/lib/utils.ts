import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function dateTimeToString(dateTimeValue: Date) {
    let dateTime = new Date(dateTimeValue);

    let dateTimeString = Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(dateTime);

    return dateTimeString;
}

export function dateToString(dateValue: Date) {
    let date = new Date(dateValue);

    let dateString = Intl.DateTimeFormat("en-US", {
        dateStyle: "medium"
    }).format(date);

    return dateString;
}

export function timeToString(timeValue: Date) {
    return timeValue.toString();
}

export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(value);
}

export function formatDuration(hours: number): string {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (m === 0) {
        return `${h}h 00m`;
    }
    return `${h}h ${m.toString().padStart(2, '0')}m`;
}

export function formatDateTimePHT(date: string, time: string): string {
    const dateObj = new Date(`${date}T${time}:00`);
    return dateObj.toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Manila',
    }) + ' PHT';
}

export function getSeatPosition(seatNumber: number): 'Window' | 'Aisle' {
    // For 2-aisle-2 layout: seats 1,4,5,8,9,12... are Window; 2,3,6,7,10,11... are Aisle
    const pos = (seatNumber - 1) % 4;
    return pos === 0 || pos === 3 ? 'Window' : 'Aisle';
}

export const customIds = {
    bus: (n: number) => `BUS-${n.toString().padStart(3, '0')}`,
    route: (n: number) => `RT-${n.toString().padStart(3, '0')}`,
    schedule: (id: number, date?: string) => {
        const datePart = date ? date.replace(/-/g, '').slice(2) : 'XXXX';
        return `SCH-${datePart}-${id.toString().padStart(2, '0')}`;
    },
    reservation: (n: number) => `RSV-${n.toString().padStart(4, '0')}`,
    log: (n: number) => `LOG-${n.toString().padStart(4, '0')}`,
};