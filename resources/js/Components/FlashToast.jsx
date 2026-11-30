import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function FlashToast({ flash: overrideFlash }) {
    const { props } = usePage();
    const flash = overrideFlash ?? props?.flash ?? {};
    const [visible, setVisible] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', message: flash.success });
            setVisible(true);
        } else if (flash?.error) {
            setToast({ type: 'error', message: flash.error });
            setVisible(true);
        }
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        if (!visible) return undefined;
        const timer = setTimeout(() => setVisible(false), 4000);
        return () => clearTimeout(timer);
    }, [visible, toast]);

    if (!visible || !toast) return null;

    const isSuccess = toast.type === 'success';

    return (
        <div className="fixed top-5 right-5 z-50 w-full max-w-sm" role="status" aria-live="polite">
            <div
                className={`flex items-start gap-3 rounded-2xl border border-line border-l-4 bg-surface p-4 shadow-sm ${
                    isSuccess ? 'border-l-ok' : 'border-l-danger'
                }`}
            >
                {isSuccess ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-ok mt-0.5" aria-hidden="true" />
                ) : (
                    <AlertCircle className="h-5 w-5 shrink-0 text-danger mt-0.5" aria-hidden="true" />
                )}
                <p className="flex-1 text-sm text-ink">{toast.message}</p>
                <button
                    type="button"
                    onClick={() => setVisible(false)}
                    aria-label="Tutup notifikasi"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-canvas hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer"
                >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
