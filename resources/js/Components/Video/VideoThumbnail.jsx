import { PlayCircle } from 'lucide-react';

const SIZES = {
    sm: {
        container: 'w-24',
        icon: 'h-7 w-7',
    },
    md: {
        container: 'w-44',
        icon: 'h-9 w-9',
    },
    lg: {
        container: 'w-full',
        icon: 'h-12 w-12',
    },
};

export default function VideoThumbnail({
    size = 'md',
    onClick = null,
    label = 'Putar video',
    className = '',
}) {
    const config = SIZES[size] ?? SIZES.md;
    const baseClasses = `aspect-video shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-brand-navy to-brand-navy-dark flex items-center justify-center ${config.container} ${className}`;

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                aria-label={label}
                className={`${baseClasses} group cursor-pointer transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:ring-offset-2`}
            >
                <PlayCircle
                    className={`${config.icon} text-white/90 transition-transform group-hover:scale-110 group-hover:text-white`}
                    aria-hidden="true"
                />
            </button>
        );
    }

    return (
        <div className={baseClasses} aria-hidden="true">
            <PlayCircle className={`${config.icon} text-white/90`} />
        </div>
    );
}
