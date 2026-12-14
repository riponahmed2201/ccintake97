import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Eye, EyeOff, RotateCcw, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { SECTORS, WELFARE_PILLARS } from '@/components/landing/constants';

const fieldClass =
    'h-10 w-full rounded-md border !border-[#DBDFE9] !bg-[#FCFCFC] px-3 text-[13px] font-normal !text-[#071437] !shadow-none outline-none transition-all duration-200 placeholder:!text-[#99A1B7] hover:!border-[#C4CADA] focus:!border-[#1B84FF] focus:!bg-white focus:!ring-[3px] focus:!ring-[#1B84FF]/10';
const textareaClass =
    'w-full rounded-md border !border-[#DBDFE9] !bg-[#FCFCFC] p-3 text-[13px] font-normal !text-[#071437] outline-none transition-all duration-200 focus:!border-[#1B84FF] focus:!bg-white focus:!ring-[3px] focus:!ring-[#1B84FF]/10';
const labelClass = 'mb-1.5 block text-[12px] font-semibold text-[#071437]';
const cardClass =
    'rounded-xl border border-[#F1F1F4] bg-white p-6 shadow-[0_3px_4px_0_rgba(0,0,0,0.03)]';

type Errors = Record<string, string>;

function SaveBar({
    saving,
    label,
    onReset,
}: {
    saving: boolean;
    label: string;
    onReset?: () => void;
}) {
    return (
        <div className="flex items-center justify-between gap-3 border-t border-[#F1F1F4] pt-4">
            {onReset ? (
                <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-[#78829D] hover:text-[#071437]"
                >
                    <RotateCcw className="size-3.5" /> Reset to defaults
                </button>
            ) : (
                <span />
            )}
            <button
                type="submit"
                disabled={saving}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1B84FF] px-4 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90 disabled:opacity-60"
            >
                <Save className="size-4" /> {saving ? 'Saving…' : label}
            </button>
        </div>
    );
}

function FieldError({ errors, k }: { errors: Errors; k: string }) {
    return errors[k] ? (
        <p className="mt-1 text-[11.5px] text-[#F8285A]">{errors[k]}</p>
    ) : null;
}

/* ------------------------------------------------------------------ Sectors */

type Sector = {
    title: string;
    count: string;
    unit: string;
    description: string;
    highlight: string;
};
const defaultSectors = (): Sector[] =>
    SECTORS.map(({ title, count, unit, description, highlight }) => ({
        title,
        count,
        unit,
        description,
        highlight: highlight ?? '',
    }));

export function SectorsEditor({ saved }: { saved: Partial<Sector>[] | null }) {
    const [items, setItems] = useState<Sector[]>(() =>
        defaultSectors().map((d, i) => ({ ...d, ...saved?.[i] })),
    );
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const set = (i: number, k: keyof Sector, v: string) =>
        setItems((prev) =>
            prev.map((it, j) => (j === i ? { ...it, [k]: v } : it)),
        );

    return (
        <form
            className={`${cardClass} space-y-5`}
            onSubmit={(e) => {
                e.preventDefault();
                router.post(
                    '/admin/cms/sections/config',
                    { section: 'sectors', items },
                    {
                        preserveScroll: true,
                        onStart: () => setSaving(true),
                        onFinish: () => setSaving(false),
                        onError: (errs) => setErrors(errs as Errors),
                        onSuccess: () => setErrors({}),
                    },
                );
            }}
        >
            <div>
                <h2 className="text-[15px] font-bold text-[#071437]">
                    “Where we lead” — six profession cards
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#78829D]">
                    Each card keeps its icon. Edit the profession, the number
                    and the supporting text.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {items.map((it, i) => {
                    const Icon = SECTORS[i].icon;
                    return (
                        <div
                            key={i}
                            className="space-y-3 rounded-xl border border-[#F1F1F4] bg-[#FCFCFC] p-4"
                        >
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-8 items-center justify-center rounded-lg bg-[#091324] text-[#FFC27D]">
                                    <Icon className="size-4" />
                                </span>
                                <span className="text-[12px] font-semibold tracking-wide text-[#78829D] uppercase">
                                    Card {i + 1}
                                </span>
                            </div>
                            <div>
                                <label className={labelClass}>Profession</label>
                                <Input
                                    className={fieldClass}
                                    value={it.title}
                                    onChange={(e) =>
                                        set(i, 'title', e.target.value)
                                    }
                                />
                                <FieldError
                                    errors={errors}
                                    k={`items.${i}.title`}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClass}>Number</label>
                                    <Input
                                        className={fieldClass}
                                        value={it.count}
                                        onChange={(e) =>
                                            set(i, 'count', e.target.value)
                                        }
                                        placeholder="e.g. 84"
                                    />
                                    <FieldError
                                        errors={errors}
                                        k={`items.${i}.count`}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Unit</label>
                                    <Input
                                        className={fieldClass}
                                        value={it.unit}
                                        onChange={(e) =>
                                            set(i, 'unit', e.target.value)
                                        }
                                        placeholder="e.g. Officers"
                                    />
                                    <FieldError
                                        errors={errors}
                                        k={`items.${i}.unit`}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    className={textareaClass}
                                    value={it.description}
                                    onChange={(e) =>
                                        set(i, 'description', e.target.value)
                                    }
                                />
                                <FieldError
                                    errors={errors}
                                    k={`items.${i}.description`}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Footnote</label>
                                <Input
                                    className={fieldClass}
                                    value={it.highlight}
                                    onChange={(e) =>
                                        set(i, 'highlight', e.target.value)
                                    }
                                    placeholder="e.g. Army · Navy · Air Force"
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
            <SaveBar
                saving={saving}
                label="Save cards"
                onReset={() => setItems(defaultSectors())}
            />
        </form>
    );
}

/* ------------------------------------------------------------------ Welfare */

type Pillar = {
    figure: string;
    label: string;
    title: string;
    description: string;
};
const defaultPillars = (): Pillar[] =>
    WELFARE_PILLARS.map(({ figure, label, title, description }) => ({
        figure,
        label,
        title,
        description,
    }));

export function WelfareEditor({ saved }: { saved: Partial<Pillar>[] | null }) {
    const [items, setItems] = useState<Pillar[]>(() =>
        defaultPillars().map((d, i) => ({ ...d, ...saved?.[i] })),
    );
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const set = (i: number, k: keyof Pillar, v: string) =>
        setItems((prev) =>
            prev.map((it, j) => (j === i ? { ...it, [k]: v } : it)),
        );

    return (
        <form
            className={`${cardClass} space-y-5`}
            onSubmit={(e) => {
                e.preventDefault();
                router.post(
                    '/admin/cms/sections/config',
                    { section: 'welfare', items },
                    {
                        preserveScroll: true,
                        onStart: () => setSaving(true),
                        onFinish: () => setSaving(false),
                        onError: (errs) => setErrors(errs as Errors),
                        onSuccess: () => setErrors({}),
                    },
                );
            }}
        >
            <div>
                <h2 className="text-[15px] font-bold text-[#071437]">
                    Welfare &amp; Trust — four figures
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#78829D]">
                    Update the totals as the trust grows. Figures can include
                    symbols, e.g. 120+ or ৳5M+. Leave empty to hide it.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {items.map((it, i) => {
                    const Icon = WELFARE_PILLARS[i].icon;
                    return (
                        <div
                            key={i}
                            className="space-y-3 rounded-xl border border-[#F1F1F4] bg-[#FCFCFC] p-4"
                        >
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-8 items-center justify-center rounded-lg bg-[#091324] text-[#FFC27D]">
                                    <Icon className="size-4" />
                                </span>
                                <span className="text-[12px] font-semibold tracking-wide text-[#78829D] uppercase">
                                    Pillar {i + 1}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClass}>Figure</label>
                                    <Input
                                        className={fieldClass}
                                        value={it.figure}
                                        onChange={(e) =>
                                            set(i, 'figure', e.target.value)
                                        }
                                    />
                                    <FieldError
                                        errors={errors}
                                        k={`items.${i}.figure`}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Label</label>
                                    <Input
                                        className={fieldClass}
                                        value={it.label}
                                        onChange={(e) =>
                                            set(i, 'label', e.target.value)
                                        }
                                        placeholder="e.g. Disbursed"
                                    />
                                    <FieldError
                                        errors={errors}
                                        k={`items.${i}.label`}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Title</label>
                                <Input
                                    className={fieldClass}
                                    value={it.title}
                                    onChange={(e) =>
                                        set(i, 'title', e.target.value)
                                    }
                                />
                                <FieldError
                                    errors={errors}
                                    k={`items.${i}.title`}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    className={textareaClass}
                                    value={it.description}
                                    onChange={(e) =>
                                        set(i, 'description', e.target.value)
                                    }
                                />
                                <FieldError
                                    errors={errors}
                                    k={`items.${i}.description`}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
            <SaveBar
                saving={saving}
                label="Save figures"
                onReset={() => setItems(defaultPillars())}
            />
        </form>
    );
}

/* --------------------------------------------------------------- Visibility */

export function VisibilityEditor({
    saved,
}: {
    saved: { reunion: boolean; committee: boolean };
}) {
    const [state, setState] = useState(saved);
    const [saving, setSaving] = useState(false);

    const rows: { key: keyof typeof state; title: string; text: string }[] = [
        {
            key: 'reunion',
            title: 'Grand Reunion banner',
            text: 'Countdown, venue and pass card — content from the “Reunion Banner” tab.',
        },
        {
            key: 'committee',
            title: 'Executive Committee',
            text: 'Office bearers from Admin → Committees (active committee).',
        },
    ];

    return (
        <form
            className={`${cardClass} space-y-5`}
            onSubmit={(e) => {
                e.preventDefault();
                router.post(
                    '/admin/cms/sections/config',
                    { section: 'visibility', ...state },
                    {
                        preserveScroll: true,
                        onStart: () => setSaving(true),
                        onFinish: () => setSaving(false),
                    },
                );
            }}
        >
            <div>
                <h2 className="text-[15px] font-bold text-[#071437]">
                    Optional home page sections
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#78829D]">
                    Turn these sections on or off on the home page. Their
                    content stays saved either way.
                </p>
            </div>
            <div className="divide-y divide-[#F1F1F4] rounded-xl border border-[#F1F1F4]">
                {rows.map((r) => {
                    const on = state[r.key];
                    return (
                        <div
                            key={r.key}
                            className="flex items-center justify-between gap-4 p-4"
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    className={`mt-0.5 flex size-8 items-center justify-center rounded-lg ${on ? 'bg-[#EAFFF1] text-[#17C653]' : 'bg-[#F9F9F9] text-[#99A1B7]'}`}
                                >
                                    {on ? (
                                        <Eye className="size-4" />
                                    ) : (
                                        <EyeOff className="size-4" />
                                    )}
                                </span>
                                <div>
                                    <div className="text-[13.5px] font-semibold text-[#071437]">
                                        {r.title}
                                    </div>
                                    <div className="text-[12.5px] text-[#78829D]">
                                        {r.text}
                                    </div>
                                </div>
                            </div>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={on}
                                aria-label={r.title}
                                onClick={() =>
                                    setState((s) => ({
                                        ...s,
                                        [r.key]: !s[r.key],
                                    }))
                                }
                                className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${on ? 'bg-[#1B84FF]' : 'bg-[#DBDFE9]'}`}
                            >
                                <span
                                    className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`}
                                />
                            </button>
                        </div>
                    );
                })}
            </div>
            <SaveBar saving={saving} label="Save visibility" />
        </form>
    );
}
