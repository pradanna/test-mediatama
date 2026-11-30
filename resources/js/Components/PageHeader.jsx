import { ArrowLeft } from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import IconButton from './IconButton';
import { formatToday } from '../lib/format';

export default function PageHeader({
    title,
    subtitle,
    actions,
    breadcrumbs = null,
    backHref = null,
    showDate = true,
    className = '',
}) {
    const resolvedBackHref =
        backHref ??
        (breadcrumbs && breadcrumbs.length >= 2
            ? breadcrumbs[breadcrumbs.length - 2]?.href ?? null
            : null);

    return (
        <div className={`mb-6 ${className}`}>
            {breadcrumbs && breadcrumbs.length > 0 && (
                <Breadcrumbs items={breadcrumbs} className="mb-2 hidden lg:block" />
            )}

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                    {resolvedBackHref && (
                        <IconButton
                            icon={ArrowLeft}
                            label="Kembali"
                            href={resolvedBackHref}
                            size="sm"
                            className="mt-0.5 shrink-0 border border-line bg-surface text-ink lg:hidden"
                        />
                    )}

                    <div className="min-w-0">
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
                </div>
                {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>
        </div>
    );
}
