import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import type { CalendarFormState } from './use-calendar-form';

/** Shows or hides the card with the report PDF. */
export function ReportArrivedField({
    form: { data, clearErrors, setField },
}: {
    form: CalendarFormState;
}) {
    const { t } = useTranslation();

    function changeArrived(hasArrived: boolean): void {
        setField('report_arrived', hasArrived);

        if (!hasArrived) {
            clearErrors('report_pdf');
        }
    }

    return (
        <div className="space-y-2">
            <label className="flex w-fit items-center gap-2 text-sm">
                <Checkbox
                    checked={data.report_arrived}
                    onCheckedChange={(checked) =>
                        changeArrived(checked === true)
                    }
                />
                <span>{t('Report arrived')}</span>
            </label>
            {data.report_arrived && (
                <p className="text-sm text-muted-foreground">
                    {t(
                        'Enable and upload the report PDF for this competition.',
                    )}
                </p>
            )}
        </div>
    );
}
