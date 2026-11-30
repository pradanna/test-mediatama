import { useId } from 'react';

export default function Checkbox({ id, label, className = '', ...props }) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <label
            htmlFor={inputId}
            className={`inline-flex items-center gap-2.5 text-sm text-ink cursor-pointer select-none ${className}`}
        >
            <input
                id={inputId}
                type="checkbox"
                className="h-4 w-4 rounded border-line text-brand-navy accent-brand-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:ring-offset-2 cursor-pointer"
                {...props}
            />
            {label && <span>{label}</span>}
        </label>
    );
}
