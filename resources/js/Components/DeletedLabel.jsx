export default function DeletedLabel({ name, deleted = false, label = 'Dihapus', className = '' }) {
    if (!deleted) {
        return <span className={className}>{name}</span>;
    }

    return (
        <span className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
            <span className="line-through text-ink-faint">{name}</span>
            <span className="inline-flex items-center rounded-full bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                {label}
            </span>
        </span>
    );
}
