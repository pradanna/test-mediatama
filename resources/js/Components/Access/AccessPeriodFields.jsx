import Button from '../Button';
import DateTimeInput from '../DateTimeInput';

const PRESETS = [
    { label: '+1 jam', minutes: 60 },
    { label: '+1 hari', minutes: 60 * 24 },
    { label: '+7 hari', minutes: 60 * 24 * 7 },
];

function pad2(value) {
    return String(value).padStart(2, '0');
}

export function toDateTimeLocalValue(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function getDefaultAccessPeriod() {
    const fiveMinutesMs = 5 * 60 * 1000;
    const roundedStart = new Date(Math.ceil(Date.now() / fiveMinutesMs) * fiveMinutesMs);
    const defaultEnd = new Date(roundedStart.getTime() + 24 * 60 * 60 * 1000);

    return {
        starts_at: toDateTimeLocalValue(roundedStart),
        ends_at: toDateTimeLocalValue(defaultEnd),
    };
}

export default function AccessPeriodFields({
    startsAt,
    endsAt,
    onStartsAtChange,
    onEndsAtChange,
    startsAtError = null,
    endsAtError = null,
}) {
    const applyPreset = (minutes) => {
        const baseDate = startsAt ? new Date(startsAt) : new Date();
        const validBase = Number.isNaN(baseDate.getTime()) ? new Date() : baseDate;

        if (!startsAt || Number.isNaN(baseDate.getTime())) {
            onStartsAtChange?.(toDateTimeLocalValue(validBase));
        }

        const nextEnd = new Date(validBase.getTime() + minutes * 60 * 1000);
        onEndsAtChange?.(toDateTimeLocalValue(nextEnd));
    };

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DateTimeInput
                    label="Mulai"
                    value={startsAt}
                    onChange={(e) => onStartsAtChange?.(e.target.value)}
                    error={startsAtError}
                    required
                />
                <DateTimeInput
                    label="Selesai"
                    value={endsAt}
                    onChange={(e) => onEndsAtChange?.(e.target.value)}
                    error={endsAtError}
                    required
                />
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-ink-muted">Preset durasi:</span>
                {PRESETS.map((preset) => (
                    <Button
                        key={preset.label}
                        variant="secondary"
                        size="sm"
                        onClick={() => applyPreset(preset.minutes)}
                    >
                        {preset.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}
