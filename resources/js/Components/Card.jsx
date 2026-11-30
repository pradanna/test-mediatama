export default function Card({
    title,
    description,
    actions,
    children,
    className = '',
    noPadding = false,
}) {
    const hasHeader = title || description || actions;

    return (
        <div className={`bg-surface border border-line rounded-2xl shadow-sm ${noPadding ? 'overflow-hidden' : 'p-6'} ${className}`}>
            {hasHeader && (
                <div className={`flex flex-wrap items-start justify-between gap-4 ${noPadding ? 'px-6 pt-6 pb-4' : 'mb-5'}`}>
                    <div>
                        {title && <h2 className="text-lg font-semibold text-ink">{title}</h2>}
                        {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
                    </div>
                    {actions && <div className="flex items-center gap-2">{actions}</div>}
                </div>
            )}
            {children}
        </div>
    );
}
