import { useEffect, useState } from 'react';
import { PlayCircle } from 'lucide-react';

const DEFAULT_THUMBNAIL = '/images/default-thumbnail.jpg';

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
    src = null,
    alt = '',
    onClick = null,
    label = 'Putar video',
    className = '',
}) {
    const [imgError, setImgError] = useState(false);
    const [defaultError, setDefaultError] = useState(false);

    useEffect(() => {
        setImgError(false);
    }, [src]);

    const config = SIZES[size] ?? SIZES.md;
    const showCustomImage = Boolean(src) && !imgError;
    const showDefaultImage = !showCustomImage && !defaultError;
    const baseClasses = `relative aspect-video shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-brand-navy to-brand-navy-dark flex items-center justify-center ${config.container} ${className}`;

    let content;

    if (showCustomImage) {
        content = (
            <>
                <img
                    src={src}
                    alt={alt || label}
                    loading="lazy"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                />
                {onClick && (
                    <span className="absolute inset-0 flex items-center justify-center bg-ink/20 transition-colors group-hover:bg-ink/35">
                        <PlayCircle
                            className={`${config.icon} text-white/95 drop-shadow transition-transform group-hover:scale-110`}
                            aria-hidden="true"
                        />
                    </span>
                )}
            </>
        );
    } else if (showDefaultImage) {
        content = (
            <>
                <img
                    src={DEFAULT_THUMBNAIL}
                    alt={alt || label}
                    loading="lazy"
                    onError={() => setDefaultError(true)}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
                {onClick && (
                    <span className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/20" />
                )}
            </>
        );
    } else {
        content = (
            <PlayCircle
                className={`${config.icon} text-white/90 ${
                    onClick ? 'transition-transform group-hover:scale-110 group-hover:text-white' : ''
                }`}
                aria-hidden="true"
            />
        );
    }

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                aria-label={label}
                className={`${baseClasses} group cursor-pointer transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:ring-offset-2`}
            >
                {content}
            </button>
        );
    }

    return (
        <div className={baseClasses} aria-hidden={!showCustomImage && !showDefaultImage}>
            {content}
        </div>
    );
}
