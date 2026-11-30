import { Head, useForm } from '@inertiajs/react';
import Button from '../../../Components/Button';
import Card from '../../../Components/Card';
import PageHeader from '../../../Components/PageHeader';
import TextInput from '../../../Components/TextInput';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function Form({ customer = null }) {
    const isEdit = Boolean(customer);

    const { data, setData, post, put, processing, errors } = useForm({
        name: customer?.name ?? '',
        email: customer?.email ?? '',
        phone: customer?.phone ?? '',
        password: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        if (isEdit) {
            put(`/admin/customers/${customer.id}`);
        } else {
            post('/admin/customers');
        }
    };

    return (
        <>
            <Head title={isEdit ? 'Edit Customer' : 'Tambah Customer'} />

            <PageHeader
                title={isEdit ? 'Edit Customer' : 'Tambah Customer'}
                subtitle={
                    isEdit
                        ? `Perbarui informasi akun ${customer.name}.`
                        : 'Buat akun customer baru untuk mengakses sistem.'
                }
                breadcrumbs={[
                    { label: 'Customer', href: '/admin/customers' },
                    { label: isEdit ? 'Edit Customer' : 'Tambah Customer' },
                ]}
            />

            <div className="max-w-2xl">
                <Card>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <TextInput
                            label="Nama Lengkap"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                            placeholder="Contoh: Budi Santoso"
                            required
                            autoFocus
                        />

                        <TextInput
                            label="Email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            error={errors.email}
                            placeholder="nama@mediatama.test"
                            required
                        />

                        <TextInput
                            label="No. Telepon"
                            type="tel"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            error={errors.phone}
                            placeholder="08xxxxxxxxxx (opsional)"
                        />

                        <TextInput
                            label="Password"
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            error={errors.password}
                            placeholder={isEdit ? '••••••••' : 'Minimal 8 karakter'}
                            hint={isEdit ? 'Kosongkan jika tidak diubah.' : undefined}
                            required={!isEdit}
                        />

                        <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
                            <Button variant="secondary" href="/admin/customers">
                                Batal
                            </Button>
                            <Button type="submit" variant="primary" loading={processing}>
                                Simpan
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </>
    );
}

Form.layout = (page) => <AdminLayout>{page}</AdminLayout>;
