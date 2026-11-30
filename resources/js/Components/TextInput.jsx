import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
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
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const resolvedType = isPassword && showPassword ? 'text' : type;

    return (
        <FormField id={inputId} label={label} error={error} hint={hint} required={required} className={className}>
            <div className="relative">
                <input
                    id={inputId}
                    type={resolvedType}
                    required={required}
                    className={`${inputControlClasses(Boolean(error))} h-11 ${isPassword ? 'pr-10' : ''} ${inputClassName}`}
                    {...props}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                        className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint hover:bg-canvas hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer"
                    >
                        {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                    </button>
                )}
            </div>
        </FormField>
    );
}
