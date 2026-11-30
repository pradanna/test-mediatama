export default function NavGroupLabel({ children, className = '' }) {
    return (
        <div
            className={`mt-6 mb-2 px-4 text-xs font-medium uppercase tracking-wider text-ink-faint ${className}`}
        >
            {children}
        </div>
    );
}
