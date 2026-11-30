import { X } from 'lucide-react';
import Button from './Button';

export default function FilterBar({
    children,
    hasActiveFilter = false,
    onReset = null,
    resetLabel = 'Reset filter',
    className = '',
}) {
    return (
        <div
            className={`mb-4 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm lg:flex-row lg:flex-wrap lg:items-end ${className}`}
        >
            {children}

            {hasActiveFilter && onReset && (
                <div className="flex items-end lg:ml-auto">
                    <Button variant="ghost" size="sm" onClick={onReset} className="h-11">
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        {resetLabel}
                    </Button>
                </div>
            )}
        </div>
    );
}
