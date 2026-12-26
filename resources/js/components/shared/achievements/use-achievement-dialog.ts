import type {
    FormDataErrors,
    FormDataKeys,
    FormDataType,
} from '@inertiajs/core';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';

type PageWithErrors = { props: { errors?: Record<string, string> } };

/** Keeps the page as it is when the server rejects a request, so typed values stay. */
export function hasServerErrors(page: PageWithErrors): boolean {
    return Object.keys(page.props.errors ?? {}).length > 0;
}

/** Form and open state of the dialog that adds or edits one achievement. */
export function useAchievementDialog<TForm extends FormDataType<TForm>>({
    initialData,
    isEditing,
}: {
    initialData: TForm;
    isEditing: boolean;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const form = useForm<TForm>(initialData);

    function changeOpen(nextOpen: boolean): void {
        setIsOpen(nextOpen);

        if (!nextOpen) {
            form.setData(initialData);
            form.clearErrors();
        }
    }

    function setField<Field extends keyof TForm & FormDataKeys<TForm>>(
        field: Field,
        value: TForm[Field],
    ): void {
        form.setData((data) => ({ ...data, [field]: value }));
        form.clearErrors(field);
    }

    /** Sends the form, or shows the given errors when there are any. */
    function save(
        url: string,
        values: Partial<TForm>,
        errors: FormDataErrors<TForm>,
    ): void {
        form.clearErrors();

        if (Object.keys(errors).length > 0) {
            form.setError(errors);

            return;
        }

        // Sent as POST with _method because PHP cannot read uploaded files from a PATCH.
        form.transform((data) => ({
            ...data,
            ...values,
            ...(isEditing && { _method: 'PATCH' }),
        }));
        form.post(url, {
            preserveScroll: true,
            preserveState: hasServerErrors,
            onSuccess: () => {
                setIsOpen(false);

                if (!isEditing) {
                    form.setData(initialData);
                }
            },
        });
    }

    return {
        // Errors keep the dialog open, so they are never hidden from the user.
        isOpen: isOpen || form.hasErrors,
        isEditing,
        changeOpen,
        cancel: () => changeOpen(false),
        data: form.data,
        errors: form.errors,
        processing: form.processing,
        progress: form.progress,
        setField,
        save,
    };
}
