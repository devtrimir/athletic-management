import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/ExternalCoachDocumentController';
import { useTranslation } from '@/hooks/use-translation';

/** A document that is not uploaded yet. The key tells them apart. */
export type NewDocument = { key: number; type: string; file: File };

/** The server takes 20 MB for one upload with all its files. */
const MAX_UPLOAD_BYTES = 17 * 1024 * 1024;

/** The new documents, and their upload together. */
export function useDocumentsForm(coachId: number) {
    const { t } = useTranslation();
    const form = useForm<{ documents: NewDocument[] }>({ documents: [] });
    const documents = form.data.documents;

    function setDocuments(changed: NewDocument[]): void {
        form.clearErrors();
        form.setData('documents', changed);
    }

    /** Adds a box for each file, where the user chooses its document type. */
    function addFiles(files: File[]): void {
        const nextKey =
            Math.max(0, ...documents.map((document) => document.key)) + 1;
        const added = files.map((file, index) => ({
            key: nextKey + index,
            type: '',
            file,
        }));

        setDocuments([...documents, ...added]);
    }

    function upload(event: FormEvent): void {
        event.preventDefault();

        const bytes = documents.reduce(
            (total, { file }) => total + file.size,
            0,
        );

        if (bytes > MAX_UPLOAD_BYTES) {
            form.setError(
                'documents',
                t(
                    'The new documents are larger than 17 MB together. Choose smaller files, or upload some of them first.',
                ),
            );

            return;
        }

        form.transform((data) => ({
            documents: data.documents.map(({ type, file }) => ({ type, file })),
        }));
        form.post(store.url(coachId), {
            preserveScroll: true,
            onSuccess: () => form.setData('documents', []),
        });
    }

    return {
        documents,
        // The server names the field of a document as "documents.0.type".
        errors: form.errors as Record<string, string | undefined>,
        isUploading: form.processing,
        progress: form.progress,
        addFiles,
        changeDocument: (changed: NewDocument) =>
            setDocuments(
                documents.map((document) =>
                    document.key === changed.key ? changed : document,
                ),
            ),
        removeDocument: (key: number) =>
            setDocuments(documents.filter((document) => document.key !== key)),
        upload,
    };
}
