export function captureVideoThumbnail(file, maxSizeMb = 2) {
    return new Promise((resolve) => {
        if (typeof document === 'undefined' || !file) {
            resolve(null);
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        const video = document.createElement('video');
        video.muted = true;
        video.playsInline = true;
        video.preload = 'auto';

        let settled = false;
        const finish = (result) => {
            if (settled) return;
            settled = true;
            URL.revokeObjectURL(objectUrl);
            video.removeAttribute('src');
            video.load();
            resolve(result);
        };

        const captureFrame = () => {
            try {
                const width = video.videoWidth;
                const height = video.videoHeight;
                if (!width || !height) {
                    finish(null);
                    return;
                }

                const maxWidth = 1280;
                const scale = width > maxWidth ? maxWidth / width : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(width * scale);
                canvas.height = Math.round(height * scale);

                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    finish(null);
                    return;
                }

                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                const maxBytes = maxSizeMb * 1024 * 1024;
                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            finish(null);
                            return;
                        }
                        if (blob.size <= maxBytes) {
                            finish(new File([blob], 'thumbnail-auto.jpg', { type: 'image/jpeg' }));
                            return;
                        }
                        canvas.toBlob(
                            (smallerBlob) => {
                                if (!smallerBlob || smallerBlob.size > maxBytes) {
                                    finish(null);
                                    return;
                                }
                                finish(new File([smallerBlob], 'thumbnail-auto.jpg', { type: 'image/jpeg' }));
                            },
                            'image/jpeg',
                            0.65,
                        );
                    },
                    'image/jpeg',
                    0.85,
                );
            } catch {
                finish(null);
            }
        };

        video.addEventListener('error', () => finish(null), { once: true });
        video.addEventListener(
            'loadeddata',
            () => {
                const targetTime = Number.isFinite(video.duration) && video.duration > 0.1 ? 0.1 : 0;
                if (targetTime === 0) {
                    captureFrame();
                } else {
                    video.addEventListener('seeked', captureFrame, { once: true });
                    video.currentTime = targetTime;
                }
            },
            { once: true },
        );

        video.src = objectUrl;
    });
}
