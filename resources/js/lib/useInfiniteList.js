import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

export function useInfiniteList(paginator, propName, resetKey = null) {
    const [items, setItems] = useState(() => paginator?.data ?? []);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setItems([]);
    }, [resetKey]);

    useEffect(() => {
        const incoming = paginator?.data ?? [];
        const currentPage = paginator?.current_page ?? 1;

        if (currentPage <= 1) {
            setItems(incoming);
            return;
        }

        setItems((prev) => {
            const seen = new Set(prev.map((item) => item.id));
            const next = incoming.filter((item) => !seen.has(item.id));
            return [...prev, ...next];
        });
    }, [paginator?.data, paginator?.current_page]);

    const hasMore = Boolean(paginator?.next_page_url);

    const loadMore = () => {
        if (loading || !paginator?.next_page_url) return;

        setLoading(true);
        router.get(
            paginator.next_page_url,
            {},
            {
                only: [propName],
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onFinish: () => setLoading(false),
            },
        );
    };

    return { items, loading, hasMore, loadMore };
}
