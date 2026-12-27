import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { RouteDefinition } from '@/wayfinder';

export type InchargeField =
    | 'incharge_id'
    | 'assigned_at'
    | 'removed_at'
    | 'assignment_reason'
    | 'removal_reason'
    | 'remarks';

type InchargeFormData = Partial<Record<InchargeField, string>>;

type Errors = Record<string, string | undefined>;

/** State of one in-charge dialog: assign, change or remove. */
export function useInchargeForm(
    action: 'assign' | 'change' | 'remove',
    route: RouteDefinition<'post' | 'patch' | 'delete'>,
    emptyForm: InchargeFormData,
) {
    const { t } = useTranslation();
    // Keeps these errors apart from those of other forms on the team page.
    const errorBag = `${action}Incharge`;
    const form = useForm<InchargeFormData>(emptyForm);
    const [isOpen, setIsOpen] = useState(false);
    const [hasFailed, setHasFailed] = useState(false);

    function clearErrors() {
        form.clearErrors();
        setHasFailed(false);
    }

    function open(startWith: InchargeFormData = {}) {
        form.setData({ ...emptyForm, ...startWith });
        clearErrors();
        setIsOpen(true);
    }

    function close() {
        setIsOpen(false);
        form.reset();
        clearErrors();
    }

    function setField(field: InchargeField, value: string) {
        form.setData(field, value);
        form.clearErrors(field);
    }

    function errorFor(field: InchargeField | 'team'): string | undefined {
        // Only the form's own errors: the page keeps its copy until the next
        // visit, so an old message would still show after the field is corrected.
        const message = (form.errors as Errors)[field];

        if (!message && field === 'team' && hasFailed) {
            return t('Unable to save the team prabhari record.');
        }

        return message;
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        clearErrors();

        form.submit(route, {
            errorBag,
            preserveScroll: true,
            onError: () => setHasFailed(true),
            onSuccess: () => {
                router.reload({ only: ['team', 'inchargeHistory'] });
                close();
            },
        });
    }

    return {
        action,
        isOpen,
        isSaving: form.processing,
        data: form.data,
        open,
        close,
        setField,
        errorFor,
        submit,
    };
}

export type InchargeForm = ReturnType<typeof useInchargeForm>;
