import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
    open = false,
    onClose,
    title,
    description,
    maxWidth = 'max-w-lg',
    children,
    footer,
}) {
    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose?.();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40"
            role="dialog"
            aria-modal="true"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div className={`flex max-h-[calc(100vh-4rem)] w-full ${maxWidth} flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm`}>
                <div className="flex shrink-0 items-start justify-between gap-4">
                    <div>
                        {title && <h3 className="text-lg font-semibold text-ink">{title}</h3>}
                        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup modal"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-canvas hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>

                {children && <div className="mt-4 min-h-0 flex-1 overflow-y-auto">{children}</div>}

                {footer && (
                    <div className="mt-6 flex shrink-0 items-center justify-between gap-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
