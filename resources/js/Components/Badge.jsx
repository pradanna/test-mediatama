const TONES = {
    neutral: { bg: 'bg-canvas text-ink-muted', dot: 'bg-ink-muted' },
    navy: { bg: 'bg-brand-navy-soft text-brand-navy', dot: 'bg-brand-navy' },
    ok: { bg: 'bg-ok-soft text-ok', dot: 'bg-ok' },
    warn: { bg: 'bg-warn-soft text-warn', dot: 'bg-warn' },
    danger: { bg: 'bg-danger-soft text-danger', dot: 'bg-danger' },
};

export default function Badge({ tone = 'neutral', dot = false, className = '', children }) {
    const config = TONES[tone] ?? TONES.neutral;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${config.bg} ${className}`}
        >
            {dot && <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden="true" />}
            {children}
        </span>
    );
}
