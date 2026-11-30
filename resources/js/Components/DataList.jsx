export default function DataList({ children, className = '' }) {
    return <ul className={`divide-y divide-line ${className}`}>{children}</ul>;
}
