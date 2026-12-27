import { Form, Link } from '@inertiajs/react';
import { ClipboardCheck, LogOut, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { logout } from '@/routes/external-coach';
import { index as attendanceForm } from '@/routes/external-coach/attendance';
import { index as performanceForm } from '@/routes/external-coach/performance';

export function HeaderActions() {
    const { t } = useTranslation();

    return (
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href={performanceForm.url()}>
                    <TrendingUp className="size-4" />
                    {t('Performance')}
                </Link>
            </Button>
            <Button asChild className="w-full sm:w-auto">
                <Link href={attendanceForm.url()}>
                    <ClipboardCheck className="size-4" />
                    {t('Attendance')}
                </Link>
            </Button>

            <Form {...logout.form()} className="col-span-2 sm:col-span-1">
                {({ processing }) => (
                    <Button
                        type="submit"
                        variant="ghost"
                        disabled={processing}
                        aria-label={t('Log out')}
                        className="w-full sm:w-auto"
                    >
                        <LogOut className="size-4" />
                        {t('Log out')}
                    </Button>
                )}
            </Form>
        </div>
    );
}
