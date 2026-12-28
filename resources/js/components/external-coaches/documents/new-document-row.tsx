import { X } from 'lucide-react';
import { ClearableSelect } from '@/components/clearable-select';
import InputError from '@/components/input-error';
import { FileRow } from '@/components/shared/file-upload/file-row';
import {
    FILE_RULES,
    fileProblem,
} from '@/components/shared/file-upload/file-rules';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import {
    DOCUMENT_TYPES,
    documentTypeLabel,
} from '@/lib/external-coach-documents';
import type { NewDocument } from './use-documents-form';

export function NewDocumentRow({
    row,
    typeError,
    fileError,
    isUploading,
    onChange,
    onRemove,
}: {
    row: NewDocument;
    typeError?: string;
    fileError?: string;
    isUploading: boolean;
    onChange: (row: NewDocument) => void;
    onRemove: () => void;
}) {
    const { t } = useTranslation();
    // "Combined" means all documents in one PDF.
    const rule =
        row.type === 'combined'
            ? FILE_RULES.combinedCoachDocument
            : FILE_RULES.externalCoachDocument;
    const problem = fileError ?? fileProblem(row.file, rule, t);

    return (
        <div className="grid items-start gap-3 sm:grid-cols-[200px_minmax(0,1fr)]">
            <div className="grid gap-1">
                <ClearableSelect
                    value={row.type}
                    onValueChange={(type) => onChange({ ...row, type })}
                    options={DOCUMENT_TYPES.map((type) => ({
                        value: type,
                        label: documentTypeLabel(type, t),
                    }))}
                    placeholder={t('Document type')}
                />
                <InputError message={typeError} />
            </div>
            <FileRow file={row.file} error={problem ?? undefined}>
                {!isUploading && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        title={t('Remove')}
                        onClick={onRemove}
                    >
                        <X />
                    </Button>
                )}
            </FileRow>
        </div>
    );
}
