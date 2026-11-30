const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'medium',
    timeStyle: 'short',
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'medium',
});

const todayFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

const numberFormatter = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
});

const relativeTimeFormatter = new Intl.RelativeTimeFormat('id', {
    numeric: 'auto',
});

export function formatDateTime(value) {
    if (!value) return '-';
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return dateTimeFormatter.format(date);
}

export function formatDate(value) {
    if (!value) return '-';
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return dateFormatter.format(date);
}

export function formatToday() {
    return todayFormatter.format(new Date());
}

export function formatFileSize(bytes) {
    if (bytes === null || bytes === undefined || Number.isNaN(Number(bytes))) {
        return '-';
    }
    const size = Number(bytes);
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${numberFormatter.format(size / 1024)} KB`;
    if (size < 1024 * 1024 * 1024) return `${numberFormatter.format(size / (1024 * 1024))} MB`;
    return `${numberFormatter.format(size / (1024 * 1024 * 1024))} GB`;
}

export function initials(name) {
    if (!name || typeof name !== 'string') return '?';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function formatRelative(iso) {
    if (!iso) return '-';
    const date = iso instanceof Date ? iso : new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';

    const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
    const absSeconds = Math.abs(diffSeconds);

    if (absSeconds < 45) return 'baru saja';
    if (absSeconds < 3600) return relativeTimeFormatter.format(Math.round(diffSeconds / 60), 'minute');
    if (absSeconds < 86400) return relativeTimeFormatter.format(Math.round(diffSeconds / 3600), 'hour');
    if (absSeconds < 2592000) return relativeTimeFormatter.format(Math.round(diffSeconds / 86400), 'day');

    return formatDate(date);
}

export function formatRemaining(iso) {
    if (!iso) return '-';
    const date = iso instanceof Date ? iso : new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';

    const diffMs = date.getTime() - Date.now();
    if (diffMs <= 0) return 'segera berakhir';

    const totalMinutes = Math.ceil(diffMs / 60000);
    if (totalMinutes < 60) {
        return `${totalMinutes} menit lagi`;
    }

    const totalHours = Math.round(diffMs / 3600000);
    return `${totalHours} jam lagi`;
}
