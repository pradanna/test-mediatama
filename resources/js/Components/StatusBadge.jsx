const BADGE_MAP = {
    access: {
        none: { label: 'Belum ada akses', bg: 'bg-canvas text-ink-muted', dot: 'bg-ink-muted' },
        pending: { label: 'Menunggu persetujuan', bg: 'bg-warn-soft text-warn', dot: 'bg-warn' },
        rejected: { label: 'Ditolak', bg: 'bg-danger-soft text-danger', dot: 'bg-danger' },
        scheduled: { label: 'Terjadwal', bg: 'bg-brand-navy-soft text-brand-navy', dot: 'bg-brand-navy' },
        active: { label: 'Aktif', bg: 'bg-ok-soft text-ok', dot: 'bg-ok' },
        expired: { label: 'Kedaluwarsa', bg: 'bg-canvas text-ink-muted', dot: 'bg-ink-muted' },
    },
    request: {
        pending: { label: 'Menunggu', bg: 'bg-warn-soft text-warn', dot: 'bg-warn' },
        approved: { label: 'Disetujui', bg: 'bg-ok-soft text-ok', dot: 'bg-ok' },
        rejected: { label: 'Ditolak', bg: 'bg-danger-soft text-danger', dot: 'bg-danger' },
    },
    grant: {
        scheduled: { label: 'Terjadwal', bg: 'bg-brand-navy-soft text-brand-navy', dot: 'bg-brand-navy' },
        active: { label: 'Aktif', bg: 'bg-ok-soft text-ok', dot: 'bg-ok' },
        expired: { label: 'Kedaluwarsa', bg: 'bg-canvas text-ink-muted', dot: 'bg-ink-muted' },
        revoked: { label: 'Dicabut', bg: 'bg-danger-soft text-danger', dot: 'bg-danger' },
    },
};

export default function StatusBadge({ type = 'access', value, className = '' }) {
    const config = BADGE_MAP[type]?.[value] ?? {
        label: value ?? '-',
        bg: 'bg-canvas text-ink-muted',
        dot: 'bg-ink-muted',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${config.bg} ${className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
            {config.label}
        </span>
    );
}
