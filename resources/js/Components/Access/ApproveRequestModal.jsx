import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Button from '../Button';
import Modal from '../Modal';
import Textarea from '../Textarea';
import AccessPeriodFields, { getDefaultAccessPeriod } from './AccessPeriodFields';

export default function ApproveRequestModal({ request = null, onClose }) {
    const [clientEndsAtError, setClientEndsAtError] = useState(null);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        starts_at: '',
        ends_at: '',
        admin_note: '',
    });

    useEffect(() => {
        if (!request) return;
        const defaults = getDefaultAccessPeriod();
        setData({
            starts_at: defaults.starts_at,
            ends_at: defaults.ends_at,
            admin_note: '',
        });
        clearErrors();
        setClientEndsAtError(null);
    }, [request?.id]);

    const handleClose = () => {
        clearErrors();
        setClientEndsAtError(null);
        onClose?.();
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!request) return;

        const startMs = Date.parse(data.starts_at);
        const endMs = Date.parse(data.ends_at);

        if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
            setClientEndsAtError('Waktu selesai harus lebih besar dari waktu mulai.');
            return;
        }

        setClientEndsAtError(null);
        post(`/admin/requests/${request.id}/approve`, {
            preserveScroll: true,
            onSuccess: () => handleClose(),
        });
    };

    return (
        <Modal
            open={Boolean(request)}
            onClose={handleClose}
            title="Setujui Permintaan Akses"
            description="Tentukan rentang waktu aktif agar customer dapat menonton video ini."
            footer={
                <>
                    <Button
                        variant="secondary"
                        onClick={handleClose}
                        disabled={processing}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="approve-request-form"
                        variant="primary"
                        loading={processing}
                    >
                        Setujui Akses
                    </Button>
                </>
            }
        >
            {request && (
                <form id="approve-request-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="rounded-xl border border-line bg-surface-muted p-3.5 text-sm space-y-1">
                        <p className="font-semibold text-ink">{request.customer?.name}</p>
                        <p className="text-ink-muted">{request.video?.title}</p>
                        {request.message && (
                            <p className="pt-1 text-xs text-ink-muted">
                                Pesan: “{request.message}”
                            </p>
                        )}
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

                    <Textarea
                        label="Catatan Admin (Opsional)"
                        placeholder="Contoh: Akses berlaku selama sesi pelatihan."
                        value={data.admin_note}
                        onChange={(e) => setData('admin_note', e.target.value)}
                        error={errors.admin_note}
                        rows={2}
                    />
                </form>
            )}
        </Modal>
    );
}
