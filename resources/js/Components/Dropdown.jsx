import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';

const ALIGNMENTS = {
    right: 'right-0',
    left: 'left-0',
};

export default function Dropdown({
    trigger,
    align = 'right',
    width = 'w-64',
    className = '',
    children,
}) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        const removeNavigateListener = router.on('navigate', () => setOpen(false));

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
            removeNavigateListener();
        };
    }, []);

    const close = () => setOpen(false);
    const toggle = () => setOpen((prev) => !prev);

    return (
        <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
            <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-haspopup="menu"
                className="flex items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:ring-offset-2 cursor-pointer"
            >
                {typeof trigger === 'function' ? trigger({ open }) : trigger}
            </button>

            {open && (
                <div
                    role="menu"
                    className={`absolute z-40 mt-2 ${width} ${
                        ALIGNMENTS[align] ?? ALIGNMENTS.right
                    } rounded-2xl border border-line bg-surface p-2 shadow-sm`}
                >
                    {typeof children === 'function' ? children({ close }) : children}
                </div>
            )}
        </div>
    );
}
