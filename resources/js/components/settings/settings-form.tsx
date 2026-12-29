import type { LucideIcon } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';

const FORM_ID = 'settings-form';

/** A settings form of one card and its save bar. Place it last inside a FormPage. */
export function SettingsForm({
    icon,
    title,
    description,
    recordName,
    note,
    submitLabel,
    cancelUrl,
    isSaving,
    onSave,
    children,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    /** Shown in the save bar. */
    recordName: string;
    /** Shown below it, instead of the text about required fields. */
    note?: string;
    submitLabel: string;
    cancelUrl: string;
    isSaving: boolean;
    onSave: () => void;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    function submit(event: FormEvent): void {
        event.preventDefault();
        onSave();
    }

    return (
        <>
            <form id={FORM_ID} onSubmit={submit}>
                <FormCard icon={icon} title={title} description={description}>
                    <FormGrid>{children}</FormGrid>
                </FormCard>
            </form>
            <FormActionBar
                formId={FORM_ID}
                title={recordName}
                note={note ?? t('Fields marked with * are required.')}
                submitLabel={submitLabel}
                isSaving={isSaving}
                cancelUrl={cancelUrl}
            />
        </>
    );
}
