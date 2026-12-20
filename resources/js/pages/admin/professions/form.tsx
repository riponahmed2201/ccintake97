import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';

interface Profession {
    id: number;
    name: string;
    description: string | null;
    highlight: string | null;
    icon: string | null;
    show_on_home: boolean;
    is_active: boolean;
    display_order: number;
}

const fieldClass =
    'h-10 w-full rounded-md border border-[#DBDFE9] bg-[#FCFCFC] px-3 text-[13px] text-[#071437] outline-none focus:border-[#1B84FF] focus:bg-white focus:ring-[3px] focus:ring-[#1B84FF]/10';
const labelClass = 'mb-1.5 block text-[12.5px] font-semibold text-[#071437]';

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <label className="block">
            <span className={labelClass}>{label}</span>
            {children}
            {error && (
                <span className="mt-1 block text-[12px] text-red-600">
                    {error}
                </span>
            )}
        </label>
    );
}

export default function ProfessionForm({
    profession,
    icons,
    nextOrder,
}: {
    profession: Profession | null;
    icons: string[];
    nextOrder: number | null;
}) {
    const title = profession ? 'Edit Profession' : 'Add Profession';
    const form = useForm({
        name: profession?.name ?? '',
        description: profession?.description ?? '',
        highlight: profession?.highlight ?? '',
        icon: profession?.icon ?? '',
        show_on_home: profession?.show_on_home ?? false,
        is_active: profession?.is_active ?? true,
        display_order: String(profession?.display_order ?? nextOrder ?? 1),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (profession) {
            form.put(`/admin/professions/${profession.id}`);
        } else {
            form.post('/admin/professions');
        }
    };

    return (
        <AdminLayout
            title={title}
            breadcrumbs={[
                { title: 'Profession Categories', href: '/admin/professions' },
                { title },
            ]}
        >
            <Head title={`${title} - ccIntake97 Admin`} />

            <form onSubmit={submit} className="w-full space-y-6">
                <div>
                    <Link
                        href="/admin/professions"
                        className="mb-2 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#78829D] hover:text-[#1B84FF]"
                    >
                        <ArrowLeft className="size-3.5" /> Back to professions
                    </Link>
                    <h1 className="text-[20px] font-bold tracking-tight text-[#071437]">
                        {title}
                    </h1>
                </div>

                <section className="grid grid-cols-1 gap-4 rounded-2xl border border-[#F1F1F4] bg-white p-6 sm:grid-cols-2">
                    <Field label="Name" error={form.errors.name}>
                        <input
                            required
                            maxLength={80}
                            placeholder="Enter profession name"
                            className={fieldClass}
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        label="Display order"
                        error={form.errors.display_order}
                    >
                        <input
                            required
                            type="number"
                            min={0}
                            className={fieldClass}
                            value={form.data.display_order}
                            onChange={(e) =>
                                form.setData('display_order', e.target.value)
                            }
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <Field
                            label="Description (home page card)"
                            error={form.errors.description}
                        >
                            <textarea
                                rows={3}
                                maxLength={400}
                                placeholder="Enter a short description"
                                className={`${fieldClass} h-auto py-2`}
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                            />
                        </Field>
                    </div>
                    <Field
                        label="Footnote (home page card)"
                        error={form.errors.highlight}
                    >
                        <input
                            maxLength={120}
                            placeholder="e.g. Army · Navy · Air Force"
                            className={fieldClass}
                            value={form.data.highlight}
                            onChange={(e) =>
                                form.setData('highlight', e.target.value)
                            }
                        />
                    </Field>
                    <Field label="Icon" error={form.errors.icon}>
                        <select
                            className={`${fieldClass} capitalize`}
                            value={form.data.icon}
                            onChange={(e) =>
                                form.setData('icon', e.target.value)
                            }
                        >
                            <option value="">Default</option>
                            {icons.map((icon) => (
                                <option key={icon} value={icon}>
                                    {icon}
                                </option>
                            ))}
                        </select>
                    </Field>
                    {(
                        [
                            ['is_active', 'Active (members can choose it)'],
                            ['show_on_home', 'Show on the home page'],
                        ] as const
                    ).map(([key, label]) => (
                        <label
                            key={key}
                            className="flex items-center gap-2 text-[13px] text-[#071437]"
                        >
                            <input
                                type="checkbox"
                                className="size-4"
                                checked={form.data[key]}
                                onChange={(e) =>
                                    form.setData(key, e.target.checked)
                                }
                            />
                            {label}
                        </label>
                    ))}
                </section>

                <Button
                    type="submit"
                    disabled={form.processing}
                    className="h-10 cursor-pointer rounded-lg bg-[#1B84FF] px-5 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90"
                >
                    Save Profession
                </Button>
            </form>
        </AdminLayout>
    );
}
