import { useId, useRef } from 'react';
import { FileVideo, UploadCloud } from 'lucide-react';
import { formatFileSize } from '../../lib/format';
import FormField from '../FormField';

export default function VideoFileInput({
    id,
    label,
    file = null,
    currentFileName = null,
    currentFileSize = null,
    maxSizeMb = 50,
    accept = '.mp4,.webm,video/mp4,video/webm',
    required = false,
    error = null,
    onChange,
    className = '',
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const inputRef = useRef(null);

    return (
        <FormField
            id={inputId}
            label={label}
            error={error}
            hint={`Format MP4 atau WebM, maksimal upload ${maxSizeMb} MB.`}
            required={required}
            className={className}
        >
            {currentFileName && (
                <div className="mb-3 flex items-center gap-2.5 rounded-xl border border-line bg-surface-muted px-3.5 py-2.5 text-xs text-ink-muted">
                    <FileVideo className="h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                    <span className="truncate font-medium text-ink">
                        File saat ini: {currentFileName}
                    </span>
                    {currentFileSize && (
                        <span className="shrink-0">({formatFileSize(currentFileSize)})</span>
                    )}
                </div>
            )}

            <input
                ref={inputRef}
                id={inputId}
                type="file"
                accept={accept}
                onChange={onChange}
                className="sr-only"
            />

            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer ${
                    error
                        ? 'border-danger bg-danger-soft/40'
                        : 'border-line bg-canvas/50 hover:border-brand-navy hover:bg-brand-navy-soft/30'
                }`}
            >
                <UploadCloud className="h-8 w-8 text-ink-muted mb-2" aria-hidden="true" />
                {file ? (
                    <>
                        <p className="text-sm font-semibold text-ink">{file.name}</p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                            {formatFileSize(file.size)} · Klik untuk mengganti file
                        </p>
                    </>
                ) : (
                    <>
                        <p className="text-sm font-medium text-ink">
                            Klik untuk memilih file video
                        </p>
                        <p className="mt-1 text-xs text-ink-muted">
                            Format MP4 atau WebM, maksimal {maxSizeMb} MB
                        </p>
                    </>
                )}
            </button>
        </FormField>
    );
}
