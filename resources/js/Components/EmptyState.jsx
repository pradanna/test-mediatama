export default function EmptyState({ icon: Icon, title, description, action, className = '' }) {
    return (
        <div className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}>
            {Icon && (
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-canvas text-ink-faint">
                    <Icon className="h-8 w-8" aria-hidden="true" />
                </div>
            )}
            <h3 className="text-base font-semibold text-ink">{title}</h3>
            {description && <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
