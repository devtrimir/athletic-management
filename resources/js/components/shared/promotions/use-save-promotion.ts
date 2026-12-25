import { router } from '@inertiajs/react';
import { useState } from 'react';

type Payload = Parameters<typeof router.post>[1];

/** Sends the promotion form, and holds the document with the server's error for it. */
export function useSavePromotion({
    url,
    isEditing,
    onSaved,
}: {
    url: string;
    isEditing: boolean;
    onSaved: () => void;
}) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [documentError, setDocumentError] = useState<string | null>(null);

    function save(payload: Payload): void {
        setIsSubmitting(true);

        const visitOptions = {
            onSuccess: () => {
                setIsSubmitting(false);
                onSaved();
            },
            onError: (errors: Record<string, string>) => {
                setIsSubmitting(false);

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
        setDocumentFile(null);
        setDocumentError(null);
    }

    return {
        isSubmitting,
        save,
        resetSave,
        document: {
            file: documentFile,
            setFile: setDocumentFile,
            error: documentError,
            setError: setDocumentError,
        },
    };
}

export type PromotionDocument = ReturnType<typeof useSavePromotion>['document'];
