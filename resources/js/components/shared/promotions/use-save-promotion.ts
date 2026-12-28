import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { Progress } from '@/components/shared/file-upload/upload-progress';
import { errorsWithoutField } from './promotion-form';
import type { PromotionFormData, PromotionFormFields } from './promotion-form';
import type { PromotionMode } from './types';

type Payload = Parameters<typeof router.post>[1];

/** Sends the promotion form, shows the server's errors, and holds the document. */
export function useSavePromotion({
    form,
    mode,
    url,
    isEditing,
    onSaved,
}: {
    form: PromotionFormFields;
    mode: PromotionMode;
    url: string;
    isEditing: boolean;
    onSaved: () => void;
}) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    /** Server errors that belong to no field on screen. */
    const [otherErrors, setOtherErrors] = useState<string[]>([]);
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [documentError, setDocumentError] = useState<string | null>(null);
    const [progress, setProgress] = useState<Progress>(null);

    function save(payload: Payload): void {
        setIsSubmitting(true);
        setOtherErrors([]);

        const visitOptions = {
            // Also runs when the server or the connection fails, so the form stays usable.
            onFinish: () => {
                setIsSubmitting(false);
                setProgress(null);
            },
            onProgress: (event: Progress | undefined) =>
                setProgress(event ?? null),
            onSuccess: onSaved,
            onError: (errors: Record<string, string>) => {
                form.setError(
                    errors as Partial<Record<keyof PromotionFormData, string>>,
                );
                setOtherErrors(errorsWithoutField(errors, mode));

                if (errors.document) {
                    setDocumentError(errors.document);
                }
            },
        };

        if (isEditing) {
            router.patch(url, payload, visitOptions);
        } else {
            router.post(url, payload, visitOptions);
        }
    }

    function resetSave(): void {
        setIsSubmitting(false);
        setOtherErrors([]);
        setDocumentFile(null);
        setDocumentError(null);
    }

    return {
        isSubmitting,
        save,
        resetSave,
        otherErrors,
        document: {
            file: documentFile,
            setFile: setDocumentFile,
            error: documentError,
            setError: setDocumentError,
            progress,
        },
    };
}

export type PromotionDocument = ReturnType<typeof useSavePromotion>['document'];
