import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface Profession {
    id: number;
    name: string;
    show_on_home: boolean;
    is_active: boolean;
    display_order: number;
    members_count: number;
}

export default function ProfessionsIndex({
    professions,
}: {
    professions: Profession[];
}) {
    const remove = (p: Profession) => {
        if (window.confirm(`Delete the profession “${p.name}”?`)) {
            router.delete(`/admin/professions/${p.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AdminLayout
            title="Profession Categories"
            breadcrumbs={[{ title: 'Profession Categories' }]}
        >
            <Head title="Profession Categories - ccIntake97 Admin" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-[20px] font-bold tracking-tight text-[#071437]">
                            Profession Categories
                        </h1>
                        <p className="mt-1 text-[13px] text-[#78829D]">
                            The list members choose from in their profile. It
                            also feeds the directory filter and the home page.
                        </p>
                    </div>
                    <Link
                        href="/admin/professions/create"
                        className="inline-flex h-10 items-center rounded-lg bg-[#1B84FF] px-4 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90"
                    >
                        <Plus className="mr-1.5 size-4" /> Add Profession
                    </Link>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#F1F1F4] bg-white text-[13px] text-[#071437]">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order</TableHead>
                                <TableHead>Profession</TableHead>
                                <TableHead>Members</TableHead>
                                <TableHead>Home page</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {professions.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell>{p.display_order}</TableCell>
                                    <TableCell className="font-semibold">
                                        {p.name}
                                    </TableCell>
                                    <TableCell>{p.members_count}</TableCell>
                                    <TableCell>
                                        {p.show_on_home ? 'Shown' : '—'}
                                    </TableCell>
                                    <TableCell>
                                        {p.is_active ? 'Active' : 'Inactive'}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                href={`/admin/professions/${p.id}/edit`}
                                                aria-label={`Edit ${p.name}`}
                                                className="rounded-md border border-[#DBDFE9] p-2 hover:text-[#1B84FF]"
                                            >
                                                <Pencil className="size-3.5" />
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => remove(p)}
                                                aria-label={`Delete ${p.name}`}
                                                className="cursor-pointer rounded-md border border-[#DBDFE9] p-2 hover:text-red-600"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </AdminLayout>
    );
}
