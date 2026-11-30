import { useId } from 'react';
import FormField, { inputControlClasses } from './FormField';

export default function FileInput({
    id,
    label,
    error,
    hint,
    required = false,
    className = '',
    inputClassName = '',
    ...props
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <FormField id={inputId} label={label} error={error} hint={hint} required={required} className={className}>
            <input
                id={inputId}
                type="file"
                required={required}
                className={`${inputControlClasses(Boolean(error))} h-11 py-2 file:mr-3 file:rounded-full file:border-0 file:bg-brand-navy-soft file:px-3 file:py-1 file:text-xs file:font-medium file:text-brand-navy hover:file:bg-brand-navy/15 cursor-pointer ${inputClassName}`}
                {...props}
            />
        </FormField>
    );
}
