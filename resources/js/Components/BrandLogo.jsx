export default function BrandLogo({ showSubtitle = false, className = '', imgClassName = 'h-9' }) {
    return (
        <div className={`inline-flex flex-col items-start ${className}`}>
            <img
                src="/images/logo-mediatama.png"
                alt="Penerbit dan Percetakan Mediatama"
                className={`${imgClassName} w-auto rounded-md object-contain`}
            />
            {showSubtitle && (
                <span className="mt-1 text-xs text-ink-muted">Sistem Perizinan Video</span>
            )}
        </div>
    );
}
