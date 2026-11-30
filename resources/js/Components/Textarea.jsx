import { useId } from 'react';
import FormField, { inputControlClasses } from './FormField';

export default function Textarea({
    id,
    label,
    error,
    hint,
    required = false,
    rows = 3,
    className = '',
    textareaClassName = '',
    ...props
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <FormField id={inputId} label={label} error={error} hint={hint} required={required} className={className}>
            <textarea
                id={inputId}
                rows={rows}
                required={required}
                className={`${inputControlClasses(Boolean(error))} py-2.5 ${textareaClassName}`}
                {...props}
            />
        </FormField>
    );
}
