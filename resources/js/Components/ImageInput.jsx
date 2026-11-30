import { useEffect, useId, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import Button from './Button';
import FormField from './FormField';
import { formatFileSize } from '../lib/format';

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageInput({
    id,
    label,
    error,
    hint,
    required = false,
    maxSizeMb = 2,
    value = null,
    currentUrl = null,
    removed = false,
    onChange,
    onRemove,
    accept = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp',
    className = '',
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const inputRef = useRef(null);

    const [previewUrl, setPreviewUrl] = useState(null);
    const [clientError, setClientError] = useState('');

    useEffect(() => {
        if (!value || !(value instanceof File)) {
            setPreviewUrl(null);
            return undefined;
        }

        const objectUrl = URL.createObjectURL(value);
        setPreviewUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [value]);

    const displayUrl = previewUrl || (!removed ? currentUrl : null);
    const activeError = clientError || error;
    const defaultHint = `JPG, PNG, atau WebP, maksimal ${maxSizeMb} MB. Disarankan rasio 16:9 (mis. 1280×720).`;

    const handleFileChange = (event) => {
        const file = event.target.files?.[0] ?? null;
        if (!file) return;

        const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
        const isAllowedType =
            ALLOWED_EXTENSIONS.includes(ext) || ALLOWED_MIME_TYPES.includes(file.type);

        if (!isAllowedType) {
            setClientError('Format gambar harus JPG, PNG, atau WebP.');
            event.target.value = '';
            return;
        }

        const maxBytes = maxSizeMb * 1024 * 1024;
        if (file.size > maxBytes) {
            setClientError(
                `Ukuran gambar (${formatFileSize(file.size)}) melebihi batas maksimal ${maxSizeMb} MB.`,
            );
            event.target.value = '';
            return;
        }

        setClientError('');
        onChange?.(file);
    };

    const handleRemove = () => {
        setClientError('');
        if (inputRef.current) {
            inputRef.current.value = '';
        }
        onRemove?.();
    };

    return (
        <FormField
            id={inputId}
            label={label}
            error={activeError}
            hint={hint ?? defaultHint}
            required={required}
            className={className}
        >
            <input
                ref={inputRef}
                id={inputId}
                type="file"
                accept={accept}
                onChange={handleFileChange}
                className="sr-only"
            />

            {displayUrl ? (
                <div className="space-y-3">
                    <div className="aspect-video w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-canvas">
                        <img
                            src={displayUrl}
                            alt="Pratinjau thumbnail"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => inputRef.current?.click()}
                        >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            Ganti
                        </Button>
                        <Button variant="danger" size="sm" onClick={handleRemove}>
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Hapus
                        </Button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-6 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer ${
                        activeError
                            ? 'border-danger bg-danger-soft/40'
                            : 'border-line bg-canvas/50 hover:border-brand-navy hover:bg-brand-navy-soft/30'
                    }`}
                >
                    <ImagePlus className="mb-2 h-7 w-7 text-ink-muted" aria-hidden="true" />
                    <p className="text-sm font-medium text-ink">
                        Klik untuk memilih gambar thumbnail
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                        JPG, PNG, atau WebP, maksimal {maxSizeMb} MB
                    </p>
                </button>
            )}
        </FormField>
    );
}
