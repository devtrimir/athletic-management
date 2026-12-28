import { X } from 'lucide-react';
import { ClearableSelect } from '@/components/clearable-select';
import InputError from '@/components/input-error';
import { ColorIcon } from '@/components/shared/color-icon';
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
import { documentTypeIcon } from './document-type-icon';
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
            isNew
            picture={<FileThumbnail file={file} className="size-11" />}
            cornerButton={
                !isUploading && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground"
                        title={t('Remove chosen file')}
                        onClick={onRemove}
                    >
                        <X />
                    </Button>
                )
            }
            footer={
                <div className="grid gap-1.5 [&_button]:bg-background">
                    <ClearableSelect
                        value={type}
                        onValueChange={(changed) =>
                            onChange({ ...document, type: changed })
                        }
                        options={DOCUMENT_TYPES.map((option) => ({
                            value: option,
                            label: documentTypeLabel(option, t),
                            icon: (
                                <ColorIcon
                                    icon={documentTypeIcon(option)}
                                    className="size-4"
                                />
                            ),
                        }))}
                        placeholder={t('Choose the document type')}
                    />
                    <InputError message={typeError} />
                </div>
            }
        >
            <p
                className="truncate text-sm leading-snug font-semibold"
                title={file.name}
            >
                {file.name}
            </p>
            <p className="text-xs text-muted-foreground">
                {fileSizeLabel(file.size)}
            </p>
            {problem ? (
                <InputError message={problem} className="text-xs" />
            ) : (
                <p className="text-xs font-medium text-primary">
                    {t('Not uploaded yet')}
                </p>
            )}
        </DocumentBox>
    );
}
