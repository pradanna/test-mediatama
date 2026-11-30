import { initials } from '../lib/format';

const SIZES = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
};

export default function Avatar({ name, size = 'md', className = '' }) {
    return (
        <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-navy-soft font-semibold text-brand-navy ${
                SIZES[size] ?? SIZES.md
            } ${className}`}
        >
            {initials(name)}
        </span>
    );
}
