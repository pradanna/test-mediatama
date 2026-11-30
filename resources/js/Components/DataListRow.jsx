const ALIGNMENTS = {
    center: 'sm:items-center',
    start: 'sm:items-start',
};

export default function DataListRow({
    children,
    actions = null,
    align = 'center',
    className = '',
}) {
    const alignClass = ALIGNMENTS[align] ?? ALIGNMENTS.center;

    return (
        <li
            className={`flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-canvas sm:flex-row ${alignClass} sm:justify-between lg:px-6 ${className}`}
        >
            <div className="min-w-0 flex-1">{children}</div>
            {actions && (
                <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                    {actions}
                </div>
            )}
        </li>
    );
}
