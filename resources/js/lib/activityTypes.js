import { createElement, Fragment } from 'react';
import { Ban, CheckCircle2, Clock, Inbox, KeyRound, XCircle } from 'lucide-react';
import DeletedLabel from '../Components/DeletedLabel';

export const TONE_ICON_CLASSES = {
    navy: 'bg-brand-navy-soft text-brand-navy',
    ok: 'bg-ok-soft text-ok',
    danger: 'bg-danger-soft text-danger',
    neutral: 'bg-canvas text-ink-muted',
};

export const ACTIVITY_TYPES = {
    request_created: {
        label: 'Pengajuan',
        icon: Inbox,
        tone: 'navy',
    },
    request_approved: {
        label: 'Disetujui',
        icon: CheckCircle2,
        tone: 'ok',
    },
    request_rejected: {
        label: 'Ditolak',
        icon: XCircle,
        tone: 'danger',
    },
    access_granted: {
        label: 'Akses Langsung',
        icon: KeyRound,
        tone: 'navy',
    },
    access_revoked: {
        label: 'Dibatalkan',
        icon: Ban,
        tone: 'danger',
    },
    access_expired: {
        label: 'Berakhir',
        icon: Clock,
        tone: 'neutral',
    },
};

export function getActivityMeta(type) {
    return ACTIVITY_TYPES[type] ?? ACTIVITY_TYPES.request_created;
}

export function renderActivitySentence({ type, customer, video, perspective = 'admin' }) {
    const customerNode = createElement(
        'strong',
        { className: 'font-semibold text-ink' },
        createElement(DeletedLabel, {
            name: customer?.name ?? '-',
            deleted: Boolean(customer?.deleted),
            label: 'Tidak aktif',
        }),
    );

    const videoNode = createElement(
        'em',
        { className: 'not-italic font-medium text-ink' },
        createElement(DeletedLabel, {
            name: video?.title ?? '-',
            deleted: Boolean(video?.deleted),
        }),
    );

    if (perspective === 'customer') {
        switch (type) {
            case 'request_created':
                return createElement(Fragment, null, 'Anda mengajukan akses ', videoNode);
            case 'request_approved':
                return createElement(Fragment, null, 'Permintaan Anda untuk ', videoNode, ' disetujui');
            case 'request_rejected':
                return createElement(Fragment, null, 'Permintaan Anda untuk ', videoNode, ' ditolak');
            case 'access_granted':
                return createElement(Fragment, null, 'Anda diberi akses langsung ke ', videoNode);
            case 'access_revoked':
                return createElement(Fragment, null, 'Akses Anda ke ', videoNode, ' dibatalkan');
            case 'access_expired':
                return createElement(Fragment, null, 'Akses Anda ke ', videoNode, ' berakhir');
            default:
                return videoNode;
        }
    }

    switch (type) {
        case 'request_created':
            return createElement(Fragment, null, customerNode, ' mengajukan akses ', videoNode);
        case 'request_approved':
            return createElement(Fragment, null, 'Permintaan ', customerNode, ' untuk ', videoNode, ' disetujui');
        case 'request_rejected':
            return createElement(Fragment, null, 'Permintaan ', customerNode, ' untuk ', videoNode, ' ditolak');
        case 'access_granted':
            return createElement(Fragment, null, customerNode, ' diberi akses langsung ke ', videoNode);
        case 'access_revoked':
            return createElement(Fragment, null, 'Akses ', customerNode, ' ke ', videoNode, ' dibatalkan');
        case 'access_expired':
            return createElement(Fragment, null, 'Akses ', customerNode, ' ke ', videoNode, ' berakhir');
        default:
            return createElement(Fragment, null, customerNode, ' · ', videoNode);
    }
}
