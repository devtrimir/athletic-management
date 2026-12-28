import { X } from 'lucide-react';
import { ClearableSelect } from '@/components/clearable-select';
import InputError from '@/components/input-error';
import {
    FILE_RULES,
    fileProblem,
} from '@/components/shared/file-upload/file-rules';
import { FileThumbnail } from '@/components/shared/file-upload/file-thumbnail';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import {
    DOCUMENT_TYPES,
    documentTypeLabel,
} from '@/lib/external-coach-documents';
import { fileSizeLabel } from '@/lib/utils';
import { DocumentBox } from './document-box';
import type { NewDocument } from './use-documents-form';

/** A chosen file that is not uploaded yet, with the choice of its type. */
export function NewDocumentCard({
    document,
    typeError,
    fileError,
    isUploading,
    onChange,
    onRemove,
}: {
    document: NewDocument;
    typeError?: string;
    fileError?: string;
    isUploading: boolean;
    onChange: (document: NewDocument) => void;
    onRemove: () => void;
}) {
    const { t } = useTranslation();
    const { file, type } = document;
    // "Combined" means all documents in one PDF.
    const rule =
        type === 'combined'
            ? FILE_RULES.combinedCoachDocument
            : FILE_RULES.externalCoachDocument;
    const problem = fileError ?? fileProblem(file, rule, t);

    return (
        <DocumentBox
            picture={<FileThumbnail file={file} className="h-28 w-full" />}
        >
            <ClearableSelect
                value={type}
                onValueChange={(changed) =>
                    onChange({ ...document, type: changed })
                }
                options={DOCUMENT_TYPES.map((option) => ({
                    value: option,
                    label: documentTypeLabel(option, t),
                }))}
                placeholder={t('Document type')}
            />
            <InputError message={typeError} />
            <div className="min-w-0">
                <p className="truncate" title={file.name}>
                    {file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                    {fileSizeLabel(file.size)}
                </p>
            </div>
            <InputError message={problem ?? undefined} />
            {!isUploading && (
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="absolute top-2 right-2 size-7 rounded-full"
                    title={t('Remove chosen file')}
                    onClick={onRemove}
                >
                    <X />
                </Button>
            )}
        </DocumentBox>
    );
}
