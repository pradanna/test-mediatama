import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { Search, X } from 'lucide-react';

export default function SearchInput({
    initialValue = '',
    value: controlledValue,
    onChange,
    paramName = 'search',
    extraParams = {},
    placeholder = 'Cari...',
    routeUrl,
    className = '',
}) {
    const isControlled = typeof onChange === 'function';
    const [internalValue, setInternalValue] = useState(initialValue ?? '');
    const isFirstRender = useRef(true);

    const value = isControlled ? (controlledValue ?? '') : internalValue;

    useEffect(() => {
        if (!isControlled) {
            setInternalValue(initialValue ?? '');
        }
    }, [initialValue, isControlled]);

    useEffect(() => {
        if (isControlled) {
            return undefined;
        }

        if (isFirstRender.current) {
            isFirstRender.current = false;
            return undefined;
        }

        const timer = setTimeout(() => {
            const targetUrl = routeUrl ?? window.location.pathname;
            const query = {
                ...extraParams,
                ...(internalValue.trim() ? { [paramName]: internalValue.trim() } : {}),
            };

            router.get(targetUrl, query, {
                preserveState: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [internalValue, paramName, routeUrl, isControlled, JSON.stringify(extraParams)]);

    const handleChange = (nextValue) => {
        if (isControlled) {
            onChange(nextValue);
        } else {
            setInternalValue(nextValue);
        }
    };

    return (
        <div className={`relative ${className}`}>
            <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                aria-hidden="true"
            />
            <input
                type="text"
                value={value}
                onChange={(event) => handleChange(event.target.value)}
                placeholder={placeholder}
                className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-9 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy/20"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => handleChange('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint hover:bg-canvas hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer"
                >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}
