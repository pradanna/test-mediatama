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
        <div className="min-h-screen bg-canvas flex items-center justify-center px-4 py-8">
            <Head title="Masuk" />
            <FlashToast />

            <div className="w-full max-w-md">
                <Card>
                    <BrandLogo showSubtitle={false} className="mb-6" />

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
    );
}
