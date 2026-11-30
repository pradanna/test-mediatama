import Card from './Card';

export default function DataTable({
    columns = [],
    rows = [],
    rowKey = (row) => row.id,
    empty = null,
}) {
    if (!rows || rows.length === 0) {
        return <Card noPadding>{empty}</Card>;
    }

    return (
        <Card noPadding>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-line bg-surface-muted text-xs font-medium uppercase tracking-wider text-ink-muted">
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    scope="col"
                                    className={`px-4 py-3 lg:px-6 ${
                                        col.align === 'right' ? 'text-right' : 'text-left'
                                    } ${col.secondary ? 'hidden wide:table-cell' : ''} ${col.className ?? ''}`}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {rows.map((row) => (
                            <tr key={rowKey(row)} className="transition-colors hover:bg-canvas">
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`px-4 py-3 lg:px-6 align-middle text-sm ${
                                            col.align === 'right' ? 'text-right' : ''
                                        } ${col.secondary ? 'hidden wide:table-cell' : ''} ${col.className ?? ''}`}
                                    >
                                        {col.render(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}
