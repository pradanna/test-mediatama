import { useInfiniteList } from '../lib/useInfiniteList';
import { useIsDesktop } from '../lib/useMediaQuery';
import DataTable from './DataTable';
import MobileCardList from './MobileCardList';
import TablePaginationBar from './TablePaginationBar';

export default function ResponsiveDataView({
    paginator = {},
    propName,
    columns = [],
    renderCard,
    empty = null,
    rowKey = (row) => row.id,
    resetKey = null,
}) {
    const isDesktop = useIsDesktop();
    const { items, loading, hasMore, loadMore } = useInfiniteList(paginator, propName, resetKey);

    if (isDesktop) {
        return (
            <>
                <DataTable
                    columns={columns}
                    rows={paginator?.data ?? []}
                    rowKey={rowKey}
                    empty={empty}
                />
                <TablePaginationBar paginator={paginator} />
            </>
        );
    }

    return (
        <MobileCardList
            items={items}
            renderCard={renderCard}
            keyExtractor={rowKey}
            hasMore={hasMore}
            loading={loading}
            onLoadMore={loadMore}
            empty={empty}
        />
    );
}
