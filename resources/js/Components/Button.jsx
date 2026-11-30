import { Link } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
    primary: 'bg-brand-navy text-white hover:bg-brand-navy-dark focus-visible:ring-brand-navy',
    secondary: 'bg-surface text-ink border border-line hover:bg-canvas focus-visible:ring-brand-navy',
    danger: 'bg-danger-soft text-danger hover:bg-brand-red/15 focus-visible:ring-danger',
    'danger-solid': 'bg-brand-red text-white hover:bg-brand-red-dark focus-visible:ring-brand-red',
    ghost: 'text-ink-muted hover:bg-canvas hover:text-ink focus-visible:ring-brand-navy',
};

const SIZES = {
    md: 'h-11 px-5 text-sm',
    sm: 'h-9 px-3.5 text-xs',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    href = null,
    type = 'button',
    className = '',
    children,
    ...props
}) {
    const isDisabled = disabled || loading;
    const baseClasses =
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
    const classes = `${baseClasses} ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`;

    if (href && !isDisabled) {
        return (
            <Link href={href} className={classes} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <button type={type} disabled={isDisabled} className={classes} {...props}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {children}
        </button>
    );
}
