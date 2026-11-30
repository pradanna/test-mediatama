import { Link } from '@inertiajs/react';

export default function StatCard({
    label,
    value,
    icon: Icon,
    caption,
    href,
    linkLabel,
    badge,
}) {
    return (
        <div className="bg-surface border border-line rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
                <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                        {label}
                    </span>
                    {Icon && (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-canvas text-ink-muted">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                    )}
                </div>

                <div className="mt-3 flex items-baseline gap-2.5">
                    <span className="text-3xl wide:text-4xl font-bold text-ink">{value}</span>
                    {badge}
                </div>
            </div>

            {(caption || (href && linkLabel)) && (
                <>
                    <div className="my-4 border-t border-line" />
                    <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-ink-muted">{caption}</span>
                        {href && linkLabel && (
                            <Link
                                href={href}
                                className="font-medium text-brand-red hover:text-brand-red-dark whitespace-nowrap focus:outline-none focus-visible:underline"
                            >
                                {linkLabel}
                            </Link>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
