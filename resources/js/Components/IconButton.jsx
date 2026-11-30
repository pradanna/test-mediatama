import { Link } from '@inertiajs/react';

const VARIANTS = {
    default: 'text-ink-muted hover:bg-canvas hover:text-ink focus-visible:ring-brand-navy',
    danger: 'text-ink-muted hover:bg-danger-soft hover:text-danger focus-visible:ring-danger',
};

const SIZES = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
};

const ICON_SIZES = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
};

export default function IconButton({
    icon: Icon,
    label,
    variant = 'default',
    size = 'md',
    href = null,
    type = 'button',
    className = '',
    ...props
}) {
    const baseClasses =
        'inline-flex shrink-0 items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
    const classes = `${baseClasses} ${VARIANTS[variant] ?? VARIANTS.default} ${SIZES[size] ?? SIZES.md} ${className}`;
    const iconClasses = ICON_SIZES[size] ?? ICON_SIZES.md;

    if (href) {
        return (
            <Link href={href} aria-label={label} title={label} className={classes} {...props}>
                {Icon && <Icon className={iconClasses} aria-hidden="true" />}
            </Link>
        );
    }

    return (
        <button type={type} aria-label={label} title={label} className={classes} {...props}>
            {Icon && <Icon className={iconClasses} aria-hidden="true" />}
        </button>
    );
}
