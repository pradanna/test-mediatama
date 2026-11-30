export default function AuthIllustrationPanel({
    imageSrc = '/images/login-books.jpg',
    imageAlt = 'Koleksi buku pembelajaran Mediatama',
    eyebrow = 'Mediatama Video',
    title,
    description,
    className = '',
}) {
    return (
        <div
            className={`hidden lg:flex relative lg:min-h-[420px] wide:min-h-[540px] flex-col justify-between overflow-hidden rounded-2xl bg-brand-navy p-6 wide:p-8 text-white ${className}`}
        >
            <img
                src={imageSrc}
                alt={imageAlt}
                className="absolute inset-0 h-full w-full object-cover"
            />
            <div
                className="absolute inset-0 bg-gradient-to-t from-brand-navy-dark/90 via-brand-navy/35 to-brand-navy-dark/55"
                aria-hidden="true"
            />

            <div className="relative z-10 flex items-center gap-3">
                <span className="text-xs font-medium uppercase tracking-widest text-white/90">
                    {eyebrow}
                </span>
                <span className="h-px w-16 bg-white/45" aria-hidden="true" />
            </div>

            <div className="relative z-10 max-w-sm">
                <h2 className="text-3xl font-bold leading-tight tracking-tight">{title}</h2>
                {description && (
                    <p className="mt-3 text-sm leading-relaxed text-white/85">{description}</p>
                )}
            </div>
        </div>
    );
}
