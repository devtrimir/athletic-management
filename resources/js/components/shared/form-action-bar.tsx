import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/**
 * Save and Cancel for a page form, floating at the bottom of the screen.
 * Place it last inside a FormPage. AppSidebarLayout looks for its data-slot.
 */
export function FormActionBar({
    formId,
    title,
    note,
    submitLabel,
    isSaving,
    cancelUrl,
}: {
    /** The id of the form to submit, because the bar sits outside of it. */
    formId: string;
    /** Whose record is being filled in. */
    title: string;
    /** What saving does, or what can be done after it. */
    note: string;
    submitLabel: string;
    isSaving: boolean;
    cancelUrl: string;
}) {
    const { t } = useTranslation();

    return (
        <div
            data-slot="form-action-bar"
            className="sticky bottom-4 z-10 mt-auto flex items-center justify-between gap-4 rounded-xl border bg-card/95 px-4 py-3 shadow-lg backdrop-blur sm:px-6"
        >
            <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{title}</p>
                <p className="hidden text-xs text-muted-foreground sm:block">
                    {note}
                </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
                <Button type="submit" form={formId} disabled={isSaving}>
                    {isSaving ? t('Saving…') : submitLabel}
                </Button>
                <Button type="button" variant="outline" asChild>
                    <Link href={cancelUrl}>{t('Cancel')}</Link>
                </Button>
            </div>
        </div>
    );
}
