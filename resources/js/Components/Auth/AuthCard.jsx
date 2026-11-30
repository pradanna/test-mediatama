export default function AuthCard({ children, className = '' }) {
    return (
        <div
            className={`w-full max-w-4xl wide:max-w-5xl rounded-3xl border border-line bg-surface p-2.5 shadow-sm sm:p-3 wide:p-4 grid grid-cols-1 lg:grid-cols-2 gap-3 wide:gap-4 ${className}`}
        >
            {children}
        </div>
    );
}
