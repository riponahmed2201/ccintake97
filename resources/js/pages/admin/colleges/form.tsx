import React, { useMemo, useRef, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronDown, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { checkImageSize } from '@/lib/utils';
import { HOUSE_DOT } from '@/components/landing/house-colors';
import type { College } from '@/types';

interface Props {
    college: College | null;
}

const fieldClass =
    'h-10 w-full rounded-md border !border-[#DBDFE9] !bg-[#FCFCFC] px-3 text-[13px] font-normal !text-[#071437] !shadow-none outline-none transition-all duration-200 placeholder:!text-[#99A1B7] hover:!border-[#C4CADA] focus:!border-[#1B84FF] focus:!bg-white focus:!ring-[3px] focus:!ring-[#1B84FF]/10 dark:!bg-[#FCFCFC] dark:!text-[#071437]';
const textareaClass = fieldClass.replace('h-10 ', 'p-3 ').replace('px-3 ', '');
const labelClass = 'mb-1.5 block text-[12.5px] font-semibold text-[#071437]';
const cardClass =
    'rounded-2xl border border-[#F1F1F4] bg-white p-6 shadow-[0_1px_2px_rgba(7,20,55,0.03)]';

function SectionHead({
    n,
    title,
    desc,
}: {
    n: number;
    title: string;
    desc: string;
}) {
    return (
        <div className="flex items-start gap-3 border-b border-[#F1F1F4] pb-4">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#F1F6FF] text-[12.5px] font-bold text-[#1B84FF]">
                {n}
            </span>
            <div>
                <h2 className="text-[14px] leading-7 font-bold text-[#071437]">
                    {title}
                </h2>
                <p className="text-[12px] text-[#78829D]">{desc}</p>
            </div>
        </div>
    );
}

export default function CollegeForm({ college }: Props) {
    const isEdit = college !== null;
    const title = isEdit ? 'Edit Cadet College' : 'Add Cadet College';
    const logoInput = useRef<HTMLInputElement>(null);
    const [logoBusy, setLogoBusy] = useState(false);
    const [logoError, setLogoError] = useState<string | null>(null);
    const coverInput = useRef<HTMLInputElement>(null);
    const [coverBusy, setCoverBusy] = useState(false);
    const [coverError, setCoverError] = useState<string | null>(null);

    const form = useForm<{
        name: string;
        short_name: string;
        website: string;
        established_year: string;
        location: string;
        description: string;
        tagline: string;
        intake_number: string;
        cadet_count: string;
        display_order: string;
        ex_cadet_association_url: string;
        houses: { id?: number; name: string; color: string }[];
        logo: File | null;
    }>({
        name: college?.name ?? '',
        short_name: college?.short_name ?? '',
        website: college?.website ?? '',
        established_year: college?.established_year
            ? String(college.established_year)
            : '',
        location: college?.location ?? '',
        description: college?.description ?? '',
        tagline: college?.tagline ?? '',
        intake_number: college?.intake_number
            ? String(college.intake_number)
            : '',
        cadet_count: college?.cadet_count ? String(college.cadet_count) : '',
        display_order: college?.display_order
            ? String(college.display_order)
            : '',
        ex_cadet_association_url: college?.ex_cadet_association_url ?? '',
        houses: (college?.houses ?? []).map((h) => ({
            id: h.id,
            name: h.name,
            color: h.color || '',
        })),
        logo: null,
    });

    const pendingPreview = useMemo(
        () => (form.data.logo ? URL.createObjectURL(form.data.logo) : null),
        [form.data.logo],
    );
    const logoSrc = pendingPreview ?? college?.logo_url ?? null;
    const err = form.errors as Record<string, string | undefined>;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            ...d,
            established_year: d.established_year
                ? parseInt(d.established_year)
                : null,
            intake_number: d.intake_number ? parseInt(d.intake_number) : null,
            cadet_count: d.cadet_count ? parseInt(d.cadet_count) : null,
            display_order: d.display_order ? parseInt(d.display_order) : null,
            houses: d.houses
                .filter((h) => h.name.trim() !== '')
                .map((h) => ({ id: h.id, name: h.name, color: h.color })),
            logo: d.logo,
        }));
        if (isEdit) {
            form.put(`/admin/colleges/${college.id}`);
        } else {
            form.post('/admin/colleges', { forceFormData: true });
        }
    };

    const pickLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setLogoError(null);
        if (!isEdit) {
            form.setData('logo', file);
            return;
        }
        // Existing college: upload straight away, like the old dialog did.
        setLogoBusy(true);
        router.post(
            `/admin/colleges/${college.id}/logo`,
            { logo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errs) => setLogoError(errs.logo || 'Upload failed.'),
                onFinish: () => setLogoBusy(false),
            },
        );
    };

    const removeLogo = () => {
        if (isEdit && !window.confirm('Remove the college logo?')) return;
        if (!isEdit) {
            form.setData('logo', null);
            return;
        }
        router.delete(`/admin/colleges/${college.id}/logo`, {
            preserveScroll: true,
        });
    };

    const pickCover = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = checkImageSize(e.target.files?.[0]);
        e.target.value = '';
        if (!file || !college) return;
        setCoverError(null);
        setCoverBusy(true);
        router.post(
            `/admin/colleges/${college.id}/cover`,
            { cover: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errs) =>
                    setCoverError(errs.cover || 'Upload failed.'),
                onFinish: () => setCoverBusy(false),
            },
        );
    };

    const removeCover = () => {
        if (!college) return;
        if (!window.confirm('Remove the main picture of this college?')) return;
        router.delete(`/admin/colleges/${college.id}/cover`, {
            preserveScroll: true,
        });
    };

    const [houseBusy, setHouseBusy] = useState<number | null>(null);
    const [houseError, setHouseError] = useState<string | null>(null);
    const houseInput = useRef<HTMLInputElement>(null);
    const houseTarget = useRef<number | null>(null);

    // The saved photo comes from the server record (not the editable form), so it stays current
    // after an upload without touching what is typed in the other fields.
    const savedHouse = (id?: number) =>
        id ? college?.houses?.find((x) => x.id === id) : undefined;

    const pickHousePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = checkImageSize(e.target.files?.[0]);
        e.target.value = '';
        const houseId = houseTarget.current;
        if (!file || !college || !houseId) return;
        setHouseError(null);
        setHouseBusy(houseId);
        router.post(
            `/admin/colleges/${college.id}/houses/${houseId}/photo`,
            { photo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                preserveState: true,
                onError: (errs) =>
                    setHouseError(errs.photo || 'Upload failed.'),
                onFinish: () => setHouseBusy(null),
            },
        );
    };

    const removeHousePhoto = (houseId: number) => {
        if (!college) return;
        if (!window.confirm('Remove this house photo?')) return;
        router.delete(`/admin/colleges/${college.id}/houses/${houseId}/photo`, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const setHouse = (i: number, key: 'name' | 'color', value: string) =>
        form.setData(
            'houses',
            form.data.houses.map((h, j) =>
                j === i ? { ...h, [key]: value } : h,
            ),
        );

    const text = (
        key:
            | 'name'
            | 'short_name'
            | 'website'
            | 'established_year'
            | 'location'
            | 'tagline'
            | 'intake_number'
            | 'cadet_count'
            | 'display_order'
            | 'ex_cadet_association_url',
        label: string,
        props: React.InputHTMLAttributes<HTMLInputElement> = {},
    ) => (
        <div>
            <label className={labelClass}>{label}</label>
            <input
                className={fieldClass}
                value={form.data[key]}
                onChange={(e) => form.setData(key, e.target.value)}
                {...props}
            />
            {err[key] && (
                <p className="mt-1 text-[11.5px] text-rose-600">{err[key]}</p>
            )}
        </div>
    );

    return (
        <AdminLayout
            title={title}
            breadcrumbs={[
                { title: 'Cadet Colleges', href: '/admin/colleges' },
                { title },
            ]}
        >
            <Head title={`${title} - ccIntake97 Admin`} />

            <form onSubmit={submit} className="w-full space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <Link
                            href="/admin/colleges"
                            className="mb-2 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#78829D] hover:text-[#1B84FF]"
                        >
                            <ArrowLeft className="size-3.5" /> Back to colleges
                        </Link>
                        <h1 className="text-[20px] font-bold tracking-tight text-[#071437]">
                            {isEdit ? college.name : 'Add Cadet College'}
                        </h1>
                    </div>
                </div>

                <div className="space-y-6">
                    <section className={`${cardClass} space-y-4`}>
                        <SectionHead
                            n={1}
                            title="Logo & main picture"
                            desc="The crest shows beside the college name. The main picture (gate or campus) shows on the colleges page, the home page and Our story."
                        />
                        <div className="flex items-center gap-4 rounded-xl border border-dashed border-[#DBDFE9] bg-[#FCFCFC] p-4">
                            <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-amber-300/70 bg-white">
                                {logoSrc ? (
                                    <img
                                        src={logoSrc}
                                        alt=""
                                        className="size-full object-contain p-1"
                                    />
                                ) : (
                                    <span className="text-[12px] font-bold text-[#99A1B7]">
                                        {form.data.short_name || 'Logo'}
                                    </span>
                                )}
                            </span>
                            <div className="flex-1 space-y-1.5">
                                <div className="text-[13px] font-semibold text-[#071437]">
                                    College logo / crest
                                </div>
                                <div className="text-[11.5px] text-[#78829D]">
                                    PNG, JPG or WebP · max 2 MB · square,
                                    transparent background works best
                                </div>
                                <div className="flex gap-2 pt-0.5">
                                    <input
                                        ref={logoInput}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={pickLogo}
                                    />
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={logoBusy}
                                        onClick={() =>
                                            logoInput.current?.click()
                                        }
                                        className="h-8 rounded-lg border-[#DBDFE9] bg-white px-3 text-[12px] font-semibold text-[#4B5675] hover:bg-[#FCFCFC]"
                                    >
                                        <ImagePlus className="mr-1.5 size-3.5" />
                                        {logoBusy
                                            ? 'Uploading…'
                                            : logoSrc
                                              ? 'Replace'
                                              : 'Upload'}
                                    </Button>
                                    {logoSrc && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={removeLogo}
                                            className="h-8 rounded-lg px-3 text-[12px] font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                        >
                                            <Trash2 className="mr-1.5 size-3.5" />
                                            Remove
                                        </Button>
                                    )}
                                </div>
                                {(logoError || err.logo) && (
                                    <div className="text-[11.5px] text-rose-600">
                                        {logoError || err.logo}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col gap-4 rounded-xl border border-dashed border-[#DBDFE9] bg-[#FCFCFC] p-4 sm:flex-row sm:items-center">
                            <span className="flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DBDFE9] bg-white">
                                {college?.cover_image_url ? (
                                    <img
                                        src={college.cover_image_url}
                                        alt=""
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <span className="px-2 text-center text-[11.5px] font-semibold text-[#99A1B7]">
                                        Built-in photo
                                    </span>
                                )}
                            </span>
                            <div className="flex-1 space-y-1.5">
                                <div className="text-[13px] font-semibold text-[#071437]">
                                    Main picture (gate or campus)
                                </div>
                                <div className="text-[11.5px] text-[#78829D]">
                                    {isEdit
                                        ? 'PNG, JPG or WebP · max 5 MB · landscape, at least 1400 px wide works best'
                                        : 'Save the college first, then add its main picture here.'}
                                </div>
                                {isEdit && (
                                    <div className="flex gap-2 pt-0.5">
                                        <input
                                            ref={coverInput}
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="hidden"
                                            onChange={pickCover}
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={coverBusy}
                                            onClick={() =>
                                                coverInput.current?.click()
                                            }
                                            className="h-8 rounded-lg border-[#DBDFE9] bg-white px-3 text-[12px] font-semibold text-[#4B5675] hover:bg-[#FCFCFC]"
                                        >
                                            <ImagePlus className="mr-1.5 size-3.5" />
                                            {coverBusy
                                                ? 'Uploading…'
                                                : college?.cover_image_url
                                                  ? 'Replace'
                                                  : 'Upload'}
                                        </Button>
                                        {college?.cover_image_url && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={removeCover}
                                                className="h-8 rounded-lg px-3 text-[12px] font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                            >
                                                <Trash2 className="mr-1.5 size-3.5" />
                                                Remove
                                            </Button>
                                        )}
                                    </div>
                                )}
                                {(coverError || err.cover) && (
                                    <div className="text-[11.5px] text-rose-600">
                                        {coverError || err.cover}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                    <section className={`${cardClass} space-y-4`}>
                        <SectionHead
                            n={2}
                            title="Basics"
                            desc="Name, location and a short description. Display Order sets where this college appears on the website (1 = first)."
                        />
                        {text('name', 'College Name *', {
                            required: true,
                            placeholder: 'e.g. Faujdarhat Cadet College',
                        })}
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {text('short_name', 'Short Name / Code', {
                                placeholder: 'e.g. FCC, MCC',
                            })}
                            {text('established_year', 'Established Year', {
                                type: 'number',
                                placeholder: '1958',
                            })}
                            {text('location', 'Campus Location', {
                                placeholder: 'City, Division',
                            })}
                            {text('website', 'Official Website', {
                                placeholder: 'https://...',
                            })}
                            {text('display_order', 'Display Order', {
                                type: 'number',
                                min: 1,
                                max: 999,
                                placeholder: isEdit
                                    ? 'e.g. 1 = first'
                                    : 'Empty = add at the end',
                            })}
                        </div>
                        <div>
                            <label className={labelClass}>Description</label>
                            <textarea
                                rows={3}
                                placeholder="Brief history or notes about the college"
                                className={textareaClass}
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                            />
                        </div>
                    </section>
                    <section className={`${cardClass} space-y-4`}>
                        <SectionHead
                            n={3}
                            title="Intake &amp; association"
                            desc="Link this college to the 1997 intake and its ex-cadet body."
                        />
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {text('tagline', 'Tagline', {
                                placeholder: 'A short line about the college',
                            })}
                            {text(
                                'intake_number',
                                'College Intake No (for Member ID)',
                                {
                                    type: 'number',
                                    min: 1,
                                    placeholder: 'e.g. 23',
                                },
                            )}
                            {text('cadet_count', 'Cadets in 1997 intake', {
                                type: 'number',
                                min: 1,
                                placeholder: 'Leave empty until confirmed',
                            })}
                            {text(
                                'ex_cadet_association_url',
                                'Ex-Cadet Association Link',
                                { placeholder: 'https://' },
                            )}
                        </div>
                    </section>
                    <section className={`${cardClass} space-y-3`}>
                        <SectionHead
                            n={4}
                            title="Houses"
                            desc="Optional. List the college houses and their colours, then add a photo of each house (JPG, PNG or WebP, max 5 MB, landscape works best). A house without a photo shows a part of the college picture instead."
                        />
                        <input
                            ref={houseInput}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={pickHousePhoto}
                        />
                        {form.data.houses.map((h, i) => {
                            const saved = savedHouse(h.id);
                            const photo = saved?.image_url;
                            return (
                                <div
                                    key={h.id ?? `new-${i}`}
                                    className="space-y-2 rounded-xl border border-[#F1F1F4] bg-[#FCFCFC] p-3"
                                >
                                    <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                                        <input
                                            className={`${fieldClass} min-w-0 basis-full sm:flex-1 sm:basis-0`}
                                            placeholder="House name, e.g. Jinnah House"
                                            value={h.name}
                                            onChange={(e) =>
                                                setHouse(
                                                    i,
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <div className="relative min-w-0 flex-1 basis-0">
                                            <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 rounded-full ring-1 ring-black/15"
                                                style={{
                                                    backgroundColor:
                                                        HOUSE_DOT[h.color] ??
                                                        '#E5E7EB',
                                                }}
                                            />
                                            <select
                                                className={`${fieldClass} cursor-pointer appearance-none pr-9 pl-9`}
                                                aria-label="House colour"
                                                value={h.color}
                                                onChange={(e) =>
                                                    setHouse(
                                                        i,
                                                        'color',
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Colour…
                                                </option>
                                                {h.color &&
                                                    !(h.color in HOUSE_DOT) && (
                                                        <option value={h.color}>
                                                            {h.color}
                                                        </option>
                                                    )}
                                                {Object.keys(HOUSE_DOT).map(
                                                    (c) => (
                                                        <option
                                                            key={c}
                                                            value={c}
                                                        >
                                                            {c}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            <ChevronDown
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#78829D]"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            aria-label="Remove house"
                                            title="Remove this house"
                                            onClick={() =>
                                                form.setData(
                                                    'houses',
                                                    form.data.houses.filter(
                                                        (_, j) => j !== i,
                                                    ),
                                                )
                                            }
                                            className="size-10 shrink-0 rounded-md border-[#DBDFE9] bg-white text-[#78829D] shadow-none hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                    {isEdit && h.id ? (
                                        <div className="flex items-start gap-3 sm:items-center">
                                            <span className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#DBDFE9] bg-white">
                                                {photo ? (
                                                    <img
                                                        src={photo}
                                                        alt=""
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="px-1 text-center text-[10.5px] font-semibold text-[#99A1B7]">
                                                        No photo
                                                    </span>
                                                )}
                                            </span>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={
                                                        houseBusy === h.id
                                                    }
                                                    onClick={() => {
                                                        houseTarget.current =
                                                            h.id ?? null;
                                                        houseInput.current?.click();
                                                    }}
                                                    className="h-8 rounded-lg border-[#DBDFE9] bg-white px-3 text-[12px] font-semibold text-[#4B5675]"
                                                >
                                                    <ImagePlus className="mr-1.5 size-3.5" />
                                                    {houseBusy === h.id
                                                        ? 'Uploading…'
                                                        : photo
                                                          ? 'Replace photo'
                                                          : 'Add photo'}
                                                </Button>
                                                {photo && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            h.id &&
                                                            removeHousePhoto(
                                                                h.id,
                                                            )
                                                        }
                                                        className="h-8 rounded-lg px-3 text-[12px] font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                                    >
                                                        <Trash2 className="mr-1.5 size-3.5" />
                                                        Remove
                                                    </Button>
                                                )}
                                                {saved?.image_credit &&
                                                    photo && (
                                                        <span className="text-[11px] text-[#78829D]">
                                                            Credit:{' '}
                                                            {saved.image_credit}
                                                        </span>
                                                    )}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-[11.5px] text-[#78829D]">
                                            Save the college to add a photo for
                                            this house.
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                        {houseError && (
                            <p className="text-[11.5px] text-rose-600">
                                {houseError}
                            </p>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                form.setData('houses', [
                                    ...form.data.houses,
                                    { name: '', color: '' },
                                ])
                            }
                        >
                            <Plus className="size-4" /> Add house
                        </Button>
                    </section>
                </div>

                <div className="flex justify-end gap-2 pb-6">
                    <Link
                        href="/admin/colleges"
                        className="inline-flex h-10 items-center rounded-lg border border-[#DBDFE9] bg-white px-4 text-[13px] font-semibold text-[#4B5675] hover:bg-[#FCFCFC]"
                    >
                        Cancel
                    </Link>
                    <Button
                        type="submit"
                        disabled={form.processing}
                        className="h-10 rounded-lg bg-[#1B84FF] px-5 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90"
                    >
                        {isEdit ? 'Update College' : 'Save College'}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
