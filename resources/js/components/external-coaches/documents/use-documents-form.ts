import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/ExternalCoachDocumentController';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import type { FileRule } from '@/components/shared/file-upload/file-rules';
import { useTranslation } from '@/hooks/use-translation';

/** A document that is not uploaded yet. The key tells the rows apart. */
export type NewDocument = { key: number; type: string; file: File };

/** The server takes 20 MB for one upload with all its files. */
const MAX_UPLOAD_BYTES = 17 * 1024 * 1024;

/** "Combined" means all documents in one PDF. */
export function documentRule(type: string): FileRule {
    return type === 'combined'
        ? FILE_RULES.combinedCoachDocument
        : FILE_RULES.externalCoachDocument;
}

/** The rows for new documents, and their upload together. */
export function useDocumentsForm(coachId: number) {
    const { t } = useTranslation();
    const form = useForm<{ documents: NewDocument[] }>({ documents: [] });
    const rows = form.data.documents;

    function setRows(changed: NewDocument[]): void {
        form.clearErrors();
        form.setData('documents', changed);
    }

    /** Adds a row for each file, all with the given document type. */
    function addFiles(files: File[], type: string): void {
        const nextKey = Math.max(0, ...rows.map((row) => row.key)) + 1;
        const added = files.map((file, index) => ({
            key: nextKey + index,
            type,
            file,
        }));

        setRows([...rows, ...added]);
    }

    function upload(event: FormEvent): void {
        event.preventDefault();

        const bytes = rows.reduce((total, { file }) => total + file.size, 0);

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
        rows,
        // The server names the field of a row as "documents.0.type".
        errors: form.errors as Record<string, string | undefined>,
        isUploading: form.processing,
        progress: form.progress,
        addFiles,
        changeRow: (changed: NewDocument) =>
            setRows(
                rows.map((row) => (row.key === changed.key ? changed : row)),
            ),
        removeRow: (key: number) =>
            setRows(rows.filter((row) => row.key !== key)),
        upload,
    };
}
