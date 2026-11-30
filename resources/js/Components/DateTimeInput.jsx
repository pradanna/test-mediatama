import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateTime } from '../lib/format';
import Button from './Button';
import FormField, { inputControlClasses } from './FormField';
import IconButton from './IconButton';

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTHS = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

function pad2(num) {
    return String(num).padStart(2, '0');
}

function parseDateTimeLocal(value) {
    if (!value || typeof value !== 'string') return null;
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const date = new Date(year, month, day, hour, minute);
    return Number.isNaN(date.getTime()) ? null : date;
}

function toLocalValue(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function toDatePart(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function toTimePart(date) {
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function buildCalendarDays(viewYear, viewMonth) {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const gridStart = new Date(viewYear, viewMonth, 1 - startWeekday);

    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
        return {
            date,
            inMonth: date.getMonth() === viewMonth,
        };
    });
}

function isSameDay(a, b) {
    if (!a || !b) return false;
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export default function DateTimeInput({
    id,
    label,
    error,
    hint,
    required = false,
    value = '',
    onChange,
    placeholder = 'Pilih tanggal & waktu',
    disabled = false,
    className = '',
    inputClassName = '',
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const triggerRef = useRef(null);
    const popoverRef = useRef(null);

    const parsedValue = useMemo(() => parseDateTimeLocal(value), [value]);
    const today = useMemo(() => new Date(), []);

    const [open, setOpen] = useState(false);
    const [viewDate, setViewDate] = useState(() => {
        const base = parsedValue ?? new Date();
        return { year: base.getFullYear(), month: base.getMonth() };
    });
    const [manualDate, setManualDate] = useState(() => (parsedValue ? toDatePart(parsedValue) : ''));
    const [manualTime, setManualTime] = useState(() => (parsedValue ? toTimePart(parsedValue) : ''));
    const [coords, setCoords] = useState({ top: 0, left: 0 });

    useEffect(() => {
        if (parsedValue) {
            setViewDate({ year: parsedValue.getFullYear(), month: parsedValue.getMonth() });
            setManualDate(toDatePart(parsedValue));
            setManualTime(toTimePart(parsedValue));
        } else {
            setManualDate('');
            setManualTime('');
        }
    }, [value]);

    const updatePosition = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const popoverWidth = Math.min(430, window.innerWidth - 24);
        const popoverHeight = 420;

        const spaceBelow = window.innerHeight - rect.bottom;
        const openUpward = spaceBelow < popoverHeight && rect.top > spaceBelow;

        const top = openUpward
            ? Math.max(12, rect.top - popoverHeight - 8)
            : Math.min(window.innerHeight - popoverHeight - 12, rect.bottom + 8);
        const left = Math.max(12, Math.min(rect.left, window.innerWidth - popoverWidth - 12));

        setCoords({ top, left });
    };

    useEffect(() => {
        if (!open) return undefined;

        updatePosition();

        const handleMouseDown = (event) => {
            if (
                triggerRef.current?.contains(event.target) ||
                popoverRef.current?.contains(event.target)
            ) {
                return;
            }
            setOpen(false);
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                setOpen(false);
            }
        };

        const handleReposition = () => updatePosition();

        document.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('resize', handleReposition);
        window.addEventListener('scroll', handleReposition, true);

        return () => {
            document.removeEventListener('mousedown', handleMouseDown);
            document.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('resize', handleReposition);
            window.removeEventListener('scroll', handleReposition, true);
        };
    }, [open]);

    const emitChange = (nextValue) => {
        onChange?.({ target: { value: nextValue } });
    };

    const handleManualDateChange = (raw) => {
        setManualDate(raw);
        const match = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!match) return;
        const year = Number(match[1]);
        const month = Number(match[2]) - 1;
        const day = Number(match[3]);
        const base = parsedValue ?? new Date();
        const next = new Date(year, month, day, base.getHours(), base.getMinutes());
        if (!Number.isNaN(next.getTime()) && next.getMonth() === month && next.getDate() === day) {
            emitChange(toLocalValue(next));
        }
    };

    const handleManualTimeChange = (raw) => {
        setManualTime(raw);
        const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
        if (!match) return;
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return;
        const base = parsedValue ?? new Date();
        const next = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, minute);
        emitChange(toLocalValue(next));
    };

    const handleSelectDate = (dayDate) => {
        const base = parsedValue ?? new Date();
        const next = new Date(
            dayDate.getFullYear(),
            dayDate.getMonth(),
            dayDate.getDate(),
            base.getHours(),
            base.getMinutes(),
        );
        emitChange(toLocalValue(next));
    };

    const handleSelectHour = (hour) => {
        const base = parsedValue ?? new Date();
        const next = new Date(
            base.getFullYear(),
            base.getMonth(),
            base.getDate(),
            hour,
            base.getMinutes(),
        );
        emitChange(toLocalValue(next));
    };

    const handleSelectMinute = (minute) => {
        const base = parsedValue ?? new Date();
        const next = new Date(
            base.getFullYear(),
            base.getMonth(),
            base.getDate(),
            base.getHours(),
            minute,
        );
        emitChange(toLocalValue(next));
    };

    const handlePrevMonth = () => {
        setViewDate((prev) => {
            if (prev.month === 0) return { year: prev.year - 1, month: 11 };
            return { year: prev.year, month: prev.month - 1 };
        });
    };

    const handleNextMonth = () => {
        setViewDate((prev) => {
            if (prev.month === 11) return { year: prev.year + 1, month: 0 };
            return { year: prev.year, month: prev.month + 1 };
        });
    };

    const calendarDays = useMemo(
        () => buildCalendarDays(viewDate.year, viewDate.month),
        [viewDate.year, viewDate.month],
    );

    const activeHour = parsedValue ? parsedValue.getHours() : null;
    const activeMinute = parsedValue ? parsedValue.getMinutes() : null;

    const displayText = parsedValue ? formatDateTime(parsedValue) : placeholder;

    return (
        <FormField id={inputId} label={label} error={error} hint={hint} required={required} className={className}>
            <button
                ref={triggerRef}
                id={inputId}
                type="button"
                disabled={disabled}
                aria-expanded={open}
                aria-haspopup="dialog"
                onClick={() => setOpen((prev) => !prev)}
                className={`${inputControlClasses(Boolean(error))} flex h-11 items-center justify-between gap-2 text-left cursor-pointer ${inputClassName}`}
            >
                <span className={`truncate ${parsedValue ? 'text-ink' : 'text-ink-faint'}`}>
                    {displayText}
                </span>
                <Calendar className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            </button>

            {open &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        ref={popoverRef}
                        role="dialog"
                        aria-label={label ?? 'Pilih tanggal dan waktu'}
                        style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
                        className="fixed z-[60] w-[min(430px,calc(100vw-24px))] rounded-2xl border border-line bg-surface p-4 shadow-sm"
                    >
                        {/* Input manual tanggal & waktu */}
                        <div className="mb-3 grid grid-cols-2 gap-2.5 border-b border-line pb-3">
                            <div>
                                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                                    Tanggal (YYYY-MM-DD)
                                </label>
                                <input
                                    type="text"
                                    value={manualDate}
                                    onChange={(e) => handleManualDateChange(e.target.value)}
                                    placeholder="2026-11-30"
                                    className="h-9 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-faint focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy/20"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                                    Waktu (HH:MM)
                                </label>
                                <input
                                    type="text"
                                    value={manualTime}
                                    onChange={(e) => handleManualTimeChange(e.target.value)}
                                    placeholder="19:40"
                                    className="h-9 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-faint focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy/20"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            {/* Kalender */}
                            <div className="min-w-0 flex-1">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <span className="text-sm font-semibold text-ink">
                                        {MONTHS[viewDate.month]} {viewDate.year}
                                    </span>
                                    <div className="flex items-center gap-0.5">
                                        <IconButton
                                            icon={ChevronLeft}
                                            label="Bulan sebelumnya"
                                            size="sm"
                                            onClick={handlePrevMonth}
                                        />
                                        <IconButton
                                            icon={ChevronRight}
                                            label="Bulan berikutnya"
                                            size="sm"
                                            onClick={handleNextMonth}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-7 gap-0.5 text-center">
                                    {WEEKDAYS.map((day) => (
                                        <span
                                            key={day}
                                            className="py-1 text-[11px] font-medium text-ink-faint"
                                        >
                                            {day}
                                        </span>
                                    ))}
                                    {calendarDays.map(({ date, inMonth }) => {
                                        const selected = isSameDay(date, parsedValue);
                                        const isToday = isSameDay(date, today);

                                        let dayClasses = 'text-ink hover:bg-canvas';
                                        if (!inMonth) {
                                            dayClasses = 'text-ink-faint hover:bg-canvas';
                                        }
                                        if (isToday && !selected) {
                                            dayClasses = 'bg-brand-navy-soft font-semibold text-brand-navy';
                                        }
                                        if (selected) {
                                            dayClasses = 'bg-brand-navy font-semibold text-white';
                                        }

                                        return (
                                            <button
                                                key={date.toISOString()}
                                                type="button"
                                                onClick={() => handleSelectDate(date)}
                                                className={`flex h-8 w-full items-center justify-center rounded-xl text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer ${dayClasses}`}
                                            >
                                                {date.getDate()}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-2.5 flex items-center justify-between pt-1">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            emitChange('');
                                            setOpen(false);
                                        }}
                                        className="text-xs font-medium text-ink-muted hover:text-danger focus:outline-none focus-visible:underline cursor-pointer"
                                    >
                                        Hapus
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const now = new Date();
                                            setViewDate({ year: now.getFullYear(), month: now.getMonth() });
                                            emitChange(toLocalValue(now));
                                        }}
                                        className="text-xs font-medium text-brand-navy hover:underline focus:outline-none focus-visible:underline cursor-pointer"
                                    >
                                        Hari ini
                                    </button>
                                </div>
                            </div>

                            {/* Pemilih Jam & Menit (24 jam) */}
                            <div className="flex shrink-0 gap-1.5 border-l border-line pl-3">
                                <div className="flex flex-col">
                                    <span className="mb-1.5 text-center text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                                        Jam
                                    </span>
                                    <div className="max-h-56 w-14 overflow-y-auto space-y-1 pr-0.5">
                                        {HOURS.map((hour) => {
                                            const active = activeHour === hour;
                                            return (
                                                <button
                                                    key={hour}
                                                    type="button"
                                                    onClick={() => handleSelectHour(hour)}
                                                    className={`flex h-9 w-full items-center justify-center rounded-xl text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer ${
                                                        active
                                                            ? 'bg-brand-navy font-semibold text-white'
                                                            : 'text-ink hover:bg-canvas'
                                                    }`}
                                                >
                                                    {pad2(hour)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="flex flex-col">
                                    <span className="mb-1.5 text-center text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                                        Menit
                                    </span>
                                    <div className="max-h-56 w-14 overflow-y-auto space-y-1 pr-0.5">
                                        {MINUTES.map((minute) => {
                                            const active = activeMinute === minute;
                                            return (
                                                <button
                                                    key={minute}
                                                    type="button"
                                                    onClick={() => handleSelectMinute(minute)}
                                                    className={`flex h-9 w-full items-center justify-center rounded-xl text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer ${
                                                        active
                                                            ? 'bg-brand-navy font-semibold text-white'
                                                            : 'text-ink hover:bg-canvas'
                                                    }`}
                                                >
                                                    {pad2(minute)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 flex justify-end border-t border-line pt-3">
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => {
                                    if (!parsedValue) {
                                        emitChange(toLocalValue(new Date()));
                                    }
                                    setOpen(false);
                                }}
                            >
                                Gunakan Tanggal
                            </Button>
                        </div>
                    </div>,
                    document.body,
                )}
        </FormField>
    );
}
