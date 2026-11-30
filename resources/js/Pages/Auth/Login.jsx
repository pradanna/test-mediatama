import { Head, useForm } from '@inertiajs/react';
import AuthCard from '../../Components/Auth/AuthCard';
import AuthIllustrationPanel from '../../Components/Auth/AuthIllustrationPanel';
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

            <AuthCard>
                <AuthIllustrationPanel
                    title={
                        <>
                            Kelola &amp; Akses
                            <br />
                            Video Pembelajaran
                        </>
                    }
                    description="Platform pengelolaan materi video dan pemberian izin akses menonton terjadwal Mediatama."
                />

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
            </AuthCard>
        </div>
    );
}
