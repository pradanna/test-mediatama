import Badge from './Badge';

const BADGE_MAP = {
    access: {
        none: { label: 'Belum ada akses', tone: 'neutral' },
        pending: { label: 'Menunggu persetujuan', tone: 'warn' },
        rejected: { label: 'Ditolak', tone: 'danger' },
        scheduled: { label: 'Terjadwal', tone: 'navy' },
        active: { label: 'Aktif', tone: 'ok' },
        expired: { label: 'Kedaluwarsa', tone: 'neutral' },
    },
    request: {
        pending: { label: 'Menunggu', tone: 'warn' },
        approved: { label: 'Disetujui', tone: 'ok' },
        rejected: { label: 'Ditolak', tone: 'danger' },
    },
    grant: {
        scheduled: { label: 'Terjadwal', tone: 'navy' },
        active: { label: 'Aktif', tone: 'ok' },
        expired: { label: 'Kedaluwarsa', tone: 'neutral' },
        revoked: { label: 'Dibatalkan', tone: 'danger' },
    },
};

export default function StatusBadge({ type = 'access', value, className = '' }) {
    const config = BADGE_MAP[type]?.[value] ?? {
        label: value ?? '-',
        tone: 'neutral',
    };

    return (
        <Badge tone={config.tone} dot className={className}>
            {config.label}
        </Badge>
    );
}
