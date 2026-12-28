import { X } from 'lucide-react';
import InputError from '@/components/input-error';
import { FileRow } from '@/components/shared/file-upload/file-row';
import { fileProblem } from '@/components/shared/file-upload/file-rules';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { DocumentTypeSelect } from './document-type-select';
import { documentRule } from './use-documents-form';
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
    const problem =
        fileError ?? fileProblem(row.file, documentRule(row.type), t);

    return (
        <div className="grid items-start gap-3 sm:grid-cols-[200px_minmax(0,1fr)]">
            <div className="grid gap-1">
                <DocumentTypeSelect
                    value={row.type}
                    onChange={(type) => onChange({ ...row, type })}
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
