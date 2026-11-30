export default function BrandLogo({ showSubtitle = true, className = '' }) {
    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-red text-lg font-bold text-white">
                M
            </div>
            <div className="leading-tight">
                <div className="text-base font-bold text-ink">Mediatama Video</div>
                {showSubtitle && (
                    <div className="text-xs text-ink-muted">Sistem Perizinan Video</div>
                )}
            </div>
        </div>
    );
}
