export function inputControlClasses(hasError) {
    const borderClass = hasError
        ? 'border-danger focus:border-danger focus:ring-danger/20'
        : 'border-line focus:border-brand-navy focus:ring-brand-navy/20';

    return `w-full rounded-xl border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-faint transition-colors focus:outline-none focus:ring-2 disabled:bg-canvas disabled:text-ink-muted ${borderClass}`;
}

export default function FormField({ id, label, error, hint, required = false, className = '', children }) {
    return (
        <div className={className}>
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-ink mb-1.5">
                    {label}
                    {required && <span className="text-danger ml-0.5">*</span>}
                </label>
            )}
            {children}
            {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
            {!error && hint && <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>}
        </div>
    );
}
