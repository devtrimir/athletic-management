import { Head } from '@inertiajs/react';
import { ClipboardCheck } from 'lucide-react';
import { AttendanceForm } from '@/components/external-coaching/attendance/submit/attendance-form';
import type { AttendanceFormProps } from '@/components/external-coaching/attendance/submit/attendance-form';
import { PortalHeader } from '@/components/external-coaching/portal/portal-header';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachAttendance(props: AttendanceFormProps) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Training attendance')} />

            <main className="min-h-screen w-full max-w-full overflow-x-hidden bg-muted/20">
                <div className="mx-auto box-border flex w-full max-w-5xl min-w-0 flex-col gap-4 px-3 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 lg:py-8">
                    <PortalHeader
                        icon={ClipboardCheck}
                        title={t('Training attendance')}
                        description={t(
                            'Submit attendance proof for assigned athletes.',
                        )}
                    />
                    <AttendanceForm {...props} />
                </div>
            </main>
        </>
    );
}
