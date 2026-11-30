import { useCallback, useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Clock, Lock } from 'lucide-react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import CustomerLayout from '../../Layouts/CustomerLayout';
import { formatDateTime } from '../../lib/format';

function formatCountdown(remainingMs) {
    const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n) => String(n).padStart(2, '0');
    const timePart = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

    return days > 0 ? `${days} hari ${timePart}` : timePart;
}

function getCountdownColor(remainingMs) {
    if (remainingMs < 60_000) return 'text-danger';
    if (remainingMs < 600_000) return 'text-warn';
    return 'text-ink';
}

export default function Watch({ video, stream_url, ends_at, server_now }) {
    const videoRef = useRef(null);
    const redirectTimeoutRef = useRef(null);
    const expiredTriggeredRef = useRef(false);

    const [remainingMs, setRemainingMs] = useState(() => {
        const offset = Date.parse(server_now) - Date.now();
        return Math.max(0, Date.parse(ends_at) - (Date.now() + offset));
    });
    const [expired, setExpired] = useState(() => {
        const offset = Date.parse(server_now) - Date.now();
        return Date.parse(ends_at) - (Date.now() + offset) <= 0;
    });

    const handleExpire = useCallback(() => {
        if (expiredTriggeredRef.current) return;
        expiredTriggeredRef.current = true;

        videoRef.current?.pause();
        setExpired(true);
        setRemainingMs(0);

        redirectTimeoutRef.current = setTimeout(() => {
            router.visit('/dashboard');
        }, 5000);
    }, []);

    useEffect(() => {
        const offset = Date.parse(server_now) - Date.now();
        const endTimestamp = Date.parse(ends_at);

        const updateRemaining = () => {
            const nextRemaining = endTimestamp - (Date.now() + offset);
            if (nextRemaining <= 0) {
                handleExpire();
                return true;
            }
            setRemainingMs(nextRemaining);
            return false;
        };

        if (updateRemaining()) {
            return () => {
                if (redirectTimeoutRef.current) {
                    clearTimeout(redirectTimeoutRef.current);
                }
            };
        }

        const intervalId = setInterval(() => {
            if (updateRemaining()) {
                clearInterval(intervalId);
            }
        }, 1000);

        return () => {
            clearInterval(intervalId);
            if (redirectTimeoutRef.current) {
                clearTimeout(redirectTimeoutRef.current);
            }
        };
    }, [ends_at, server_now, handleExpire]);

    return (
        <>
            <Head title={video.title} />

            <div className="space-y-6">
                <div>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-navy hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy rounded"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Kembali ke daftar video
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 wide:grid-cols-3 wide:items-start">
                    <div className="space-y-4 wide:col-span-2">
                        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-black">
                            <video
                                ref={videoRef}
                                controls
                                controlsList="nodownload"
                                disablePictureInPicture
                                onContextMenu={(e) => e.preventDefault()}
                                onError={handleExpire}
                                poster={video.thumbnail_url || '/images/default-thumbnail.jpg'}
                                src={stream_url}
                                className="h-full w-full"
                            />

                            {expired && (
                                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-ink/85 p-6 text-center text-white">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
                                        <Lock className="h-6 w-6" aria-hidden="true" />
                                    </div>
                                    <div className="space-y-1">
                                        <h2 className="text-lg font-semibold">
                                            Waktu akses Anda telah berakhir
                                        </h2>
                                        <p className="text-sm text-white/80">
                                            Anda akan diarahkan ke daftar video dalam 5 detik.
                                        </p>
                                    </div>
                                    <Button variant="primary" href="/dashboard">
                                        Ajukan Ulang Akses
                                    </Button>
                                </div>
                            )}
                        </div>

                        <Card>
                            <h1 className="text-xl wide:text-2xl font-bold text-ink">{video.title}</h1>
                            {video.description && (
                                <p className="mt-2 whitespace-pre-line text-sm text-ink-muted">
                                    {video.description}
                                </p>
                            )}
                        </Card>
                    </div>

                    <Card>
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
                                <Clock className="h-4 w-4" aria-hidden="true" />
                                <span>Sisa waktu akses</span>
                            </div>

                            <p className={`text-3xl font-bold tabular-nums ${getCountdownColor(remainingMs)}`}>
                                {formatCountdown(remainingMs)}
                            </p>

                            <p className="border-t border-line pt-3 text-xs text-ink-muted">
                                Berakhir {formatDateTime(ends_at)}
                            </p>
                        </div>
                    </Card>
                </div>
            </div>
        </>
    );
}

Watch.layout = (page) => <CustomerLayout>{page}</CustomerLayout>;
