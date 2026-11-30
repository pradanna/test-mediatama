import Button from './Button';
import Modal from './Modal';

export default function ConfirmDialog({
    open = false,
    onClose,
    title = 'Konfirmasi',
    message,
    confirmLabel = 'Hapus',
    cancelLabel = 'Batal',
    onConfirm,
    processing = false,
    variant = 'danger-solid',
}) {
    return (
        <Modal
            open={open}
            onClose={processing ? undefined : onClose}
            title={title}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={processing}>
                        {cancelLabel}
                    </Button>
                    <Button variant={variant} onClick={onConfirm} loading={processing}>
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <p className="text-sm text-ink-muted leading-relaxed">{message}</p>
        </Modal>
    );
}
