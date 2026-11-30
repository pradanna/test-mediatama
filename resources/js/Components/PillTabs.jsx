export default function PillTabs({
    items = [],
    value,
    onChange,
    'aria-label': ariaLabel = 'Filter tab',
    className = '',
}) {
    return (
        <div
            className={`flex flex-wrap items-center gap-2 ${className}`}
            role="tablist"
            aria-label={ariaLabel}
        >
            {items.map((item) => {
                const isActive = value === item.value;

                return (
                    <button
                        key={item.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange?.(item.value)}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer ${
                            isActive
                                ? 'bg-brand-navy text-white'
                                : 'border border-line bg-surface text-ink hover:bg-canvas'
                        }`}
                    >
                        <span>{item.label}</span>
                        {item.count !== undefined && item.count !== null && (
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                                    isActive
                                        ? 'bg-white/20 text-white'
                                        : 'bg-canvas text-ink-muted'
                                }`}
                            >
                                {item.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
