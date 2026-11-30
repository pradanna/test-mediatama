import { useId } from 'react';
import FormField, { inputControlClasses } from './FormField';

export default function Select({
    id,
    label,
    error,
    hint,
    required = false,
    className = '',
    selectClassName = '',
    children,
    ...props
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <FormField id={inputId} label={label} error={error} hint={hint} required={required} className={className}>
            <select
                id={inputId}
                required={required}
                className={`${inputControlClasses(Boolean(error))} h-11 ${selectClassName}`}
                {...props}
            >
                {children}
            </select>
        </FormField>
    );
}
