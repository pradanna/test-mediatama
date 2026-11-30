import { Head, useForm } from '@inertiajs/react';
import BrandLogo from '../../Components/BrandLogo';
import Button from '../../Components/Button';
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

    const fillDemo = (email) => {
        setData((prev) => ({
            ...prev,
            email,
            password: 'password',
        }));
    };

    return (
        <div className="min-h-screen bg-canvas flex items-center justify-center p-3 sm:p-4 wide:p-8">
            <Head title="Masuk" />
            <FlashToast />

            <div className="w-full max-w-4xl wide:max-w-5xl rounded-3xl border border-line bg-surface p-2.5 shadow-sm sm:p-3 wide:p-4 grid grid-cols-1 lg:grid-cols-2 gap-3 wide:gap-4">
                {/* Panel kiri: ilustrasi buku full-bleed di dalam kartu */}
                <div className="hidden lg:flex relative lg:min-h-[420px] wide:min-h-[540px] flex-col justify-between overflow-hidden rounded-2xl bg-brand-navy p-6 wide:p-8 text-white">
                    <img
                        src="/images/login-books.jpg"
                        alt="Koleksi buku pembelajaran Mediatama"
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                        className="absolute inset-0 bg-gradient-to-t from-brand-navy-dark/90 via-brand-navy/35 to-brand-navy-dark/55"
                        aria-hidden="true"
                    />

                    <div className="relative z-10 flex items-center gap-3">
                        <span className="text-xs font-medium uppercase tracking-widest text-white/90">
                            Mediatama Video
                        </span>
                        <span className="h-px w-16 bg-white/45" aria-hidden="true" />
                    </div>

                    <div className="relative z-10 max-w-sm">
                        <h2 className="text-3xl font-bold leading-tight tracking-tight">
                            Kelola &amp; Akses
                            <br />
                            Video Pembelajaran
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-white/85">
                            Platform pengelolaan materi video dan pemberian izin akses menonton terjadwal Mediatama.
                        </p>
                    </div>
                </div>

                {/* Panel kanan: form login */}
                <div className="flex flex-col justify-center px-5 py-4 sm:px-8 lg:py-4 wide:px-12 wide:py-8">
                    <div className="mx-auto w-full max-w-sm">
                        <div className="mb-3 wide:mb-8 flex justify-center">
                            <BrandLogo showSubtitle={false} imgClassName="h-8 wide:h-9" />
                        </div>

                        <div className="mb-4 wide:mb-7 text-center">
                            <h1 className="text-2xl wide:text-3xl font-bold text-ink">Masuk</h1>
                            <p className="mt-1 text-sm text-ink-muted">
                                Sistem Perizinan Menonton Video
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3 wide:space-y-4">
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

                            <div className="pt-0.5 wide:pt-1">
                                <Checkbox
                                    label="Ingat saya"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                />
                            </div>

                            <div className="pt-1 wide:pt-2">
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

                        <div className="mt-4 wide:mt-5 border-t border-line pt-3 wide:pt-4">
                            <p className="mb-2 text-center text-xs text-ink-faint">
                                Isi cepat akun demo:
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => fillDemo('admin@mediatama.test')}
                                >
                                    Admin Demo
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => fillDemo('budi@mediatama.test')}
                                >
                                    Customer Demo
                                </Button>
                            </div>
                        </div>

                        <p className="mt-3.5 wide:mt-6 text-center text-xs text-ink-faint">
                            Masuk sebagai admin untuk memberi akses video, atau sebagai customer.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
