import { useEffect, useRef } from 'react';
import Button from './Button';
import Card from './Card';

export default function MobileCardList({
    items = [],
    renderCard,
    keyExtractor = (item) => item.id,
    hasMore = false,
    loading = false,
    onLoadMore,
    empty = null,
}) {
    const sentinelRef = useRef(null);
    const hasObserver = typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function';

    useEffect(() => {
        if (!hasObserver || !hasMore || loading || !sentinelRef.current) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    onLoadMore?.();
                }
            },
            { rootMargin: '120px' },
        );

        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [hasObserver, hasMore, loading, onLoadMore]);

    if (!items || items.length === 0) {
        return <Card noPadding>{empty}</Card>;
    }

    return (
        <div className="space-y-3">
            {items.map((item) => (
                <div
                    key={keyExtractor(item)}
                    className="rounded-2xl border border-line bg-surface p-4 shadow-sm"
                >
                    {renderCard(item)}
                </div>
            ))}

            {hasMore && <div ref={sentinelRef} className="h-1" aria-hidden="true" />}

            {loading && (
                <p className="py-3 text-center text-xs text-ink-muted">Memuat…</p>
            )}

            {!loading && hasMore && !hasObserver && (
                <div className="pt-1 text-center">
                    <Button variant="secondary" size="sm" onClick={onLoadMore}>
                        Muat lebih banyak
                    </Button>
                </div>
            )}

            {!loading && !hasMore && (
                <p className="py-3 text-center text-xs text-ink-faint">
                    Semua data sudah ditampilkan
                </p>
            )}
        </div>
    );
}
