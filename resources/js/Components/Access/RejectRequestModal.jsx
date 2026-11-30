import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Button from '../Button';
import Modal from '../Modal';
import Textarea from '../Textarea';

export default function RejectRequestModal({ request = null, onClose }) {
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        admin_note: '',
    });

    useEffect(() => {
        if (!request) return;
        setData({ admin_note: '' });
        clearErrors();
    }, [request?.id]);

    const handleClose = () => {
        clearErrors();
        onClose?.();
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!request) return;

        post(`/admin/requests/${request.id}/reject`, {
            preserveScroll: true,
            onSuccess: () => handleClose(),
        });
    };

    return (
        <Modal
            open={Boolean(request)}
            onClose={handleClose}
            title="Tolak Permintaan Akses"
            description="Customer dapat melihat alasan penolakan dan mengajukan permintaan ulang."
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
                        form="reject-request-form"
                        variant="danger-solid"
                        loading={processing}
                    >
                        Tolak Permintaan
                    </Button>
                </>
            }
        >
            {request && (
                <form id="reject-request-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="rounded-xl border border-line bg-surface-muted p-3.5 text-sm space-y-1">
                        <p className="font-semibold text-ink">{request.customer?.name}</p>
                        <p className="text-ink-muted">{request.video?.title}</p>
                    </div>

                    <Textarea
                        label="Alasan Penolakan (Opsional)"
                        placeholder="Tulis alasan penolakan untuk customer..."
                        value={data.admin_note}
                        onChange={(e) => setData('admin_note', e.target.value)}
                        error={errors.admin_note}
                        rows={3}
                    />
                </form>
            )}
        </Modal>
    );
}
