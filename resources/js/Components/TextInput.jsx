import { useId } from 'react';
import FormField, { inputControlClasses } from './FormField';

export default function TextInput({
    id,
    type = 'text',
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
                type={type}
                required={required}
                className={`${inputControlClasses(Boolean(error))} h-11 ${inputClassName}`}
                {...props}
            />
        </FormField>
    );
}
