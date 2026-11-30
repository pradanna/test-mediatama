export default function ProgressBar({ percentage = 0, label = 'Mengunggah...', className = '' }) {
    const safePercentage = Math.max(0, Math.min(100, Number(percentage) || 0));

    return (
        <div className={`space-y-1.5 ${className}`}>
            <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>{label}</span>
                <span className="font-medium text-ink">{safePercentage}%</span>
            </div>
            <div
                className="h-2 w-full overflow-hidden rounded-full bg-canvas"
                role="progressbar"
                aria-valuenow={safePercentage}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className="h-full rounded-full bg-brand-navy transition-all duration-150"
                    style={{ width: `${safePercentage}%` }}
                />
            </div>
        </div>
    );
}
