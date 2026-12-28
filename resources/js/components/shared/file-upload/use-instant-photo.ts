import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';
import { FILE_RULES, fileProblem } from './file-rules';
import type { Progress } from './upload-progress';

export type PhotoActions = {
    uploadUrl: string;
    removeUrl: string;
    /** Question shown before the photo is removed. */
    removeQuestion: string;
};

/** Saves or removes a profile photo straight away. Replacing and removing ask first. */
export function useInstantPhoto({
    uploadUrl,
    removeUrl,
    hasPhoto,
}: Omit<PhotoActions, 'removeQuestion'> & { hasPhoto: boolean }) {
    const { t } = useTranslation();
    const [progress, setProgress] = useState<Progress>(null);
    const [replacement, setReplacement] = useState<File | null>(null);
    const [isRemoveOpen, setIsRemoveOpen] = useState(false);

    function upload(photo: File): void {
        router.post(
            uploadUrl,
            { photo },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setProgress({ percentage: 0 }),
                onProgress: (event) =>
                    setProgress({ percentage: event?.percentage }),
                onError: (errors) =>
                    toast.error(errors.photo ?? t('Upload failed.')),
                onFinish: () => setProgress(null),
            },
        );
    }

    function choose([photo]: File[]): void {
        if (!photo) {
            return;
        }

        const problem = fileProblem(photo, FILE_RULES.profilePhoto, t);

        if (problem) {
            toast.error(problem);

            return;
        }

        if (hasPhoto) {
            setReplacement(photo);

            return;
        }

        upload(photo);
    }

    function replace(): void {
        if (replacement) {
            upload(replacement);
        }

        setReplacement(null);
    }

    function remove(): void {
        router.delete(removeUrl, {
            preserveScroll: true,
            onSuccess: () => setIsRemoveOpen(false),
        });
    }

    return {
        progress,
        choose,
        askToRemove: () => setIsRemoveOpen(true),
        dialogs: {
            isReplaceOpen: replacement !== null,
            cancelReplace: () => setReplacement(null),
            replace,
            isRemoveOpen,
            setIsRemoveOpen,
            remove,
        },
    };
}

export type InstantPhoto = ReturnType<typeof useInstantPhoto>;
