import Pagination from './Pagination';

export default function TablePaginationBar({ paginator, className = '' }) {
    if (!paginator || !paginator.total) {
        return null;
    }

    const from = paginator.from ?? 0;
    const to = paginator.to ?? 0;
    const total = paginator.total ?? 0;

    return (
        <div className={`mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row ${className}`}>
            <p className="text-xs text-ink-muted">
                Menampilkan {from}–{to} dari {total}
            </p>
            <Pagination links={paginator.links} />
        </div>
    );
}
