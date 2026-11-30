import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Button from '../Button';
import DeletedLabel from '../DeletedLabel';
import Modal from '../Modal';
import AccessPeriodFields from './AccessPeriodFields';

function isoToJakartaDateTimeLocal(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';

    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(date);

    const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const hour = map.hour === '24' ? '00' : map.hour;

    return `${map.year}-${map.month}-${map.day}T${hour}:${map.minute}`;
}

export default function EditAccessModal({ access = null, onClose }) {
    const [clientEndsAtError, setClientEndsAtError] = useState(null);

    const { data, setData, put, processing, errors, clearErrors } = useForm({
        starts_at: '',
        ends_at: '',
    });

    useEffect(() => {
        if (!access) return;

        setData({
            starts_at: isoToJakartaDateTimeLocal(access.starts_at),
            ends_at: isoToJakartaDateTimeLocal(access.ends_at),
        });
        clearErrors();
        setClientEndsAtError(null);
    }, [access?.id, access?.starts_at, access?.ends_at]);

    const handleClose = () => {
        if (processing) return;
        clearErrors();
        setClientEndsAtError(null);
        onClose?.();
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!access) return;

        const startMs = Date.parse(data.starts_at);
        const endMs = Date.parse(data.ends_at);

        if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
            setClientEndsAtError('Waktu selesai harus lebih besar dari waktu mulai.');
            return;
        }

        setClientEndsAtError(null);
        put(`/admin/accesses/${access.id}`, {
            preserveScroll: true,
            onSuccess: () => onClose?.(),
        });
    };

    return (
        <Modal
            open={Boolean(access)}
            onClose={handleClose}
            title="Edit Periode Akses"
            description="Perbarui waktu mulai dan selesai akses menonton video."
            footer={
                <>
                    <Button variant="secondary" onClick={handleClose} disabled={processing}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="edit-access-form"
                        variant="primary"
                        loading={processing}
                    >
                        Simpan Periode
                    </Button>
                </>
            }
        >
            {access && (
                <form id="edit-access-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="rounded-xl border border-line bg-canvas p-3.5 text-sm space-y-1">
                        <p className="font-semibold text-ink">
                            <DeletedLabel
                                name={access.customer?.name ?? '-'}
                                deleted={Boolean(access.customer?.deleted)}
                                label="Tidak aktif"
                            />
                        </p>
                        <p className="text-ink-muted">
                            <DeletedLabel
                                name={access.video?.title ?? '-'}
                                deleted={Boolean(access.video?.deleted)}
                            />
                        </p>
                    </div>

                    <AccessPeriodFields
                        startsAt={data.starts_at}
                        endsAt={data.ends_at}
                        onStartsAtChange={(value) => {
                            setClientEndsAtError(null);
                            setData('starts_at', value);
                        }}
                        onEndsAtChange={(value) => {
                            setClientEndsAtError(null);
                            setData('ends_at', value);
                        }}
                        startsAtError={errors.starts_at}
                        endsAtError={clientEndsAtError || errors.ends_at}
                    />

                    {access.status === 'active' && (
                        <p className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-muted">
                            Customer yang sedang menonton akan mengikuti periode baru.
                        </p>
                    )}
                </form>
            )}
        </Modal>
    );
}
