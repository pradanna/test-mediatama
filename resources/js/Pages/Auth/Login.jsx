import { Head, useForm } from '@inertiajs/react';
import BrandLogo from '../../Components/BrandLogo';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import Checkbox from '../../Components/Checkbox';
import FlashToast from '../../Components/FlashToast';
import TextInput from '../../Components/TextInput';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/login', {
            onError: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-canvas grid grid-cols-1 lg:grid-cols-2">
            <Head title="Masuk" />
            <FlashToast />

            {/* Panel kiri: ilustrasi buku */}
            <div className="hidden lg:flex flex-col justify-between bg-brand-navy p-10 xl:p-14 text-white border-t-[3px] border-t-brand-red">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red text-lg font-bold text-white">
                        M
                    </div>
                    <div className="leading-tight">
                        <div className="text-base font-bold">Mediatama Video</div>
                        <div className="text-xs text-white/75">Sistem Perizinan Video</div>
                    </div>
                </div>

                <div className="my-auto py-8">
                    <div className="overflow-hidden rounded-2xl border border-white/15 bg-surface shadow-sm">
                        <img
                            src="/images/login-books.jpg"
                            alt="Koleksi buku pembelajaran Mediatama"
                            className="w-full h-auto object-cover"
                        />
                    </div>
                    <div className="mt-6">
                        <h2 className="text-2xl font-bold tracking-tight">
                            Materi Video Pembelajaran Mediatama
                        </h2>
                        <p className="mt-2 text-sm text-white/80 max-w-md leading-relaxed">
                            Ajukan izin akses dan tonton video pendamping materi secara aman sesuai jadwal yang ditentukan admin.
                        </p>
                    </div>
                </div>

                <p className="text-xs text-white/60">
                    &copy; {new Date().getFullYear()} Mediatama Video
                </p>
            </div>

            {/* Panel kanan: form login */}
            <div className="flex items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
                <div className="w-full max-w-md">
                    <Card>
                        <BrandLogo showSubtitle={false} className="mb-6 lg:hidden" />

                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-ink">Masuk</h1>
                            <p className="mt-1 text-sm text-ink-muted">
                                Sistem Perizinan Menonton Video
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <TextInput
                                label="Email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                error={errors.email}
                                placeholder="nama@mediatama.test"
                                autoComplete="email"
                                autoFocus
                                required
                            />

                            <TextInput
                                label="Password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                error={errors.password}
                                placeholder="Masukkan password"
                                autoComplete="current-password"
                                required
                            />

                            <div className="pt-1">
                                <Checkbox
                                    label="Ingat saya"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                />
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={processing}
                                    className="w-full"
                                >
                                    Masuk
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </div>
    );
}
