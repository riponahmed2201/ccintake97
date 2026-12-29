import { CheckCircle2, Clock, Pencil, Save, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { countryName } from '@/lib/countries';
import type { Member } from '@/types';

export type ProfileApplication = {
    application_no: string;
    status: string;
};

type Props = {
    member: Member;
    photo: string | null;
    application: ProfileApplication | null;
    unsaved: boolean;
    saving: boolean;
    submitting: boolean;
    onSave: () => void;
    onSubmit: () => void;
    onEdit: (step: number) => void;
};

/** Read-only summary of what is saved, shown before the profile goes to the Admin. */
export function ProfilePreview({
    member,
    photo,
    application,
    unsaved,
    saving,
    submitting,
    onSave,
    onSubmit,
    onEdit,
}: Props) {
    const profile = member.profile;
    const address = (parts: (string | null | undefined)[]) =>
        parts.filter(Boolean).join(', ');

    const required = [
        ['Mobile number', member.user?.phone],
        ['College', member.college_id],
        ['Cadet name', profile?.cadet_name],
        ['Cadet number', member.college_cadet_no],
    ] as const;
    const missing = required
        .filter(([, value]) => !value)
        .map(([name]) => name);

    const approved =
        member.membership_status === 'approved' ||
        application?.status === 'approved';
    const waiting =
        !approved &&
        ['submitted', 'under_review'].includes(application?.status ?? '');

    type FieldValue = string | number | null | undefined;
    const sections: [string, number, [string, FieldValue][]][] = [
        [
            'Basic Information',
            0,
            [
                ['Full name', member.user?.name],
                ['Mobile number', member.user?.phone],
                ['Email address', member.user?.email],
                ['Blood group', profile?.blood_group],
                ['Spouse name', profile?.spouse_name],
                ['Children names', profile?.children_names?.join(', ')],
            ],
        ],
        [
            'College Information',
            1,
            [
                ['College name', member.college?.name],
                ['Cadet name', profile?.cadet_name],
                ['Cadet number', member.college_cadet_no],
                ['College intake no', member.college?.intake_number],
                ['House name', member.house_name],
                ['House colour', member.house_color],
                ['CCCL Life Member No', profile?.cccl_life_member_no],
            ],
        ],
        [
            'Address Information',
            2,
            [
                [
                    'Present address',
                    address([
                        profile?.present_address_line,
                        profile?.present_area,
                        profile?.city,
                        profile?.present_postal_code,
                        countryName(profile?.country_code),
                    ]),
                ],
                [
                    'Permanent address',
                    address([
                        profile?.permanent_address_line,
                        profile?.permanent_area,
                        profile?.permanent_city,
                        profile?.permanent_postal_code,
                        countryName(profile?.permanent_country_code),
                    ]),
                ],
            ],
        ],
        [
            'Professional Information',
            3,
            [
                ['Profession category', profile?.job_type],
                ['Designation', profile?.designation],
                ['Organization', profile?.organization],
                ['Office address', profile?.office_address],
                ['Office phone', profile?.office_phone],
            ],
        ],
        [
            'Additional Information',
            4,
            [
                ['WhatsApp number', profile?.whatsapp_no],
                ['Facebook', profile?.facebook_url],
                ['LinkedIn', profile?.linkedin_url],
                ['Remarks', profile?.remarks],
            ],
        ],
    ];

    return (
        <div className="space-y-5">
            <section className="flex items-center gap-4 rounded-xl border border-[#F1F1F4] bg-white p-5">
                <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F1F6FF] text-[26px] font-semibold text-[#1B84FF]">
                    {photo ? (
                        <img
                            src={photo}
                            alt=""
                            className="size-full object-cover"
                        />
                    ) : (
                        member.user?.name?.charAt(0)
                    )}
                </span>
                <div className="min-w-0">
                    <h2 className="text-[17px] font-semibold break-words text-[#071437]">
                        {member.user?.name}
                    </h2>
                    <p className="text-[13px] text-[#4B5675]">
                        Check your information below before you submit.
                    </p>
                </div>
            </section>

            {sections.map(([title, step, rows]) => (
                <section
                    key={title}
                    className="rounded-xl border border-[#F1F1F4] bg-white p-5"
                >
                    <div className="flex items-center justify-between gap-3 border-b border-[#F1F1F4] pb-3">
                        <h3 className="text-[14.5px] font-semibold text-[#071437]">
                            {title}
                        </h3>
                        <button
                            type="button"
                            onClick={() => onEdit(step)}
                            aria-label={`Edit ${title}`}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-[#1B84FF] hover:text-[#006AE6]"
                        >
                            <Pencil className="size-3.5" /> Edit
                        </button>
                    </div>
                    <dl className="grid gap-x-6 gap-y-3 pt-3 sm:grid-cols-2">
                        {rows.map(([label, value]) => (
                            <div key={label} className="min-w-0">
                                <dt className="text-[13px] font-medium text-[#4B5675]">
                                    {label}
                                </dt>
                                <dd className="text-[15px] font-semibold break-words text-[#071437]">
                                    {value ? String(value) : '—'}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            ))}

            <section className="rounded-xl border border-[#F1F1F4] bg-white p-5">
                {approved ? (
                    <p className="flex items-center gap-2 text-[13.5px] font-semibold text-emerald-700">
                        <CheckCircle2 className="size-5 shrink-0" />
                        Your membership is approved.
                    </p>
                ) : waiting && !unsaved ? (
                    <p
                        role="status"
                        className="flex items-center gap-2 text-[13.5px] font-semibold text-[#92400E]"
                    >
                        <Clock className="size-5 shrink-0" />
                        Sent to the Admin for review (
                        {application?.application_no}). Please wait for the
                        decision.
                    </p>
                ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[13px] text-[#4B5675]">
                            {unsaved
                                ? 'You have changes that are not saved yet. Save them first.'
                                : missing.length > 0
                                  ? `Still needed: ${missing.join(', ')}.`
                                  : application?.status === 'info_required'
                                    ? 'The Admin asked for more information. Update it and submit again.'
                                    : application?.status === 'rejected'
                                      ? 'Your last application was not approved. You can correct it and submit again.'
                                      : 'Everything looks right? Send it to the Admin.'}
                        </p>
                        {unsaved ? (
                            <Button
                                type="button"
                                disabled={saving}
                                onClick={onSave}
                                className="rounded-lg bg-[#1B84FF] px-5 text-[13px] font-semibold text-white hover:bg-[#006AE6]"
                            >
                                <Save className="mr-1.5 size-4" /> Save changes
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                disabled={submitting || missing.length > 0}
                                onClick={onSubmit}
                                className="rounded-lg bg-[#8B0505] px-5 text-[13px] font-semibold text-white hover:bg-[#5E0A0A]"
                            >
                                <Send className="mr-1.5 size-4" /> Submit for
                                review
                            </Button>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}
