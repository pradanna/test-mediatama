const VARIANTS = {
    red: 'bg-brand-red text-white',
    navy: 'bg-brand-navy text-white',
    warn: 'bg-warn-soft text-warn',
};

export default function CountBadge({ count, variant = 'red', className = '' }) {
    if (!count || count <= 0) {
        return null;
    }

    return (
        <span
            className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                VARIANTS[variant] ?? VARIANTS.red
            } ${className}`}
        >
            {count}
        </span>
    );
}
