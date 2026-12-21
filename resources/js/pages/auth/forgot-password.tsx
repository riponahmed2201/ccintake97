import { Form, Head } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { email } from '@/routes/password';

const fieldClass =
    'h-12 rounded-xl border-[#0B1220]/10 bg-white pl-11 text-[15px] shadow-none placeholder:text-[#0B1220]/35 focus-visible:border-[#8B0505] focus-visible:ring-4 focus-visible:ring-[#5E0A0A]/15';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Forgot password" />

            {status && (
                <div
                    role="status"
                    className="mb-6 rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-800 ring-1 ring-emerald-200"
                >
                    {status}
                </div>
            )}

            <Form {...email.form()} className="flex flex-col gap-6">
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label
                                htmlFor="email"
                                className="text-[13px] font-medium text-[#0B1220]/80"
                            >
                                Email address
                            </Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-[#0B1220]/35" />
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="Enter your registered email"
                                    className={fieldClass}
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <Button
                            type="submit"
                            className="h-12 w-full rounded-xl bg-[#5E0A0A] text-[15px] font-medium text-white hover:bg-[#8B0505]"
                            disabled={processing}
                            data-test="email-password-reset-link-button"
                        >
                            {processing && <Spinner />}
                            Email me a reset link
                        </Button>

                        <p className="text-center text-[14px] text-[#4A4F5C]">
                            Remembered it?{' '}
                            <TextLink
                                href={login()}
                                className="font-medium text-[#8B0505]"
                            >
                                Back to sign in
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Forgot your password?',
    description:
        'Enter the email you registered with and we will send you a link to choose a new one.',
};
