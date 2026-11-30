import { Ban, CheckCircle2, Inbox, KeyRound, XCircle } from 'lucide-react';
import { formatRelative } from '../../lib/format';
import DataListRow from '../DataListRow';
import DeletedLabel from '../DeletedLabel';

const ACTIVITY_META = {
    request_created: {
        icon: Inbox,
        tone: 'bg-brand-navy-soft text-brand-navy',
    },
    request_approved: {
        icon: CheckCircle2,
        tone: 'bg-ok-soft text-ok',
    },
    request_rejected: {
        icon: XCircle,
        tone: 'bg-danger-soft text-danger',
    },
    access_granted: {
        icon: KeyRound,
        tone: 'bg-brand-navy-soft text-brand-navy',
    },
    access_revoked: {
        icon: Ban,
        tone: 'bg-danger-soft text-danger',
    },
};

function renderSentence(type, customer, video) {
    const customerNode = (
        <strong className="font-semibold text-ink">
            <DeletedLabel name={customer?.name ?? '-'} deleted={Boolean(customer?.deleted)} label="Tidak aktif" />
        </strong>
    );
    const videoNode = (
        <em className="not-italic font-medium text-ink">
            <DeletedLabel name={video?.title ?? '-'} deleted={Boolean(video?.deleted)} />
        </em>
    );

    switch (type) {
        case 'request_created':
            return <>{customerNode} mengajukan akses {videoNode}</>;
        case 'request_approved':
            return <>Permintaan {customerNode} untuk {videoNode} disetujui</>;
        case 'request_rejected':
            return <>Permintaan {customerNode} untuk {videoNode} ditolak</>;
        case 'access_granted':
            return <>{customerNode} diberi akses langsung ke {videoNode}</>;
        case 'access_revoked':
            return <>Akses {customerNode} ke {videoNode} dibatalkan</>;
        default:
            return <>{customerNode} · {videoNode}</>;
    }
}

export default function ActivityItem({ activity }) {
    const meta = ACTIVITY_META[activity?.type] ?? ACTIVITY_META.request_created;
    const Icon = meta.icon;

    return (
        <DataListRow
            actions={
                <span className="text-xs text-ink-faint whitespace-nowrap">
                    {formatRelative(activity?.at)}
                </span>
            }
        >
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${meta.tone}`}
                    aria-hidden="true"
                >
                    <Icon className="h-4 w-4" />
                </span>
                <p className="min-w-0 text-sm text-ink-muted leading-snug">
                    {renderSentence(activity?.type, activity?.customer, activity?.video)}
                </p>
            </div>
        </DataListRow>
    );
}
