import { formatToday } from '../lib/format';

export default function PageHeader({ title, subtitle, actions, showDate = true, className = '' }) {
    return (
        <div className={`flex flex-wrap items-start justify-between gap-4 mb-6 ${className}`}>
            <div>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <h1 className="text-2xl wide:text-3xl font-bold text-ink">{title}</h1>
                    {showDate && (
                        <span className="text-sm text-ink-faint">
                            · {formatToday()}
                        </span>
                    )}
                </div>
                {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
    );
}
