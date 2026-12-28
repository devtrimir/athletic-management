import { Trash2 } from 'lucide-react';
import { ClearableSelect } from '@/components/clearable-select';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
    onChange,
    onRemove,
}: {
    row: NewDocument;
    typeError?: string;
    fileError?: string;
    onChange: (row: NewDocument) => void;
    onRemove: () => void;
}) {
    const { t } = useTranslation();
    // "Combined" means all documents in one PDF.
    const accept =
        row.type === 'combined'
            ? '.pdf,application/pdf'
            : '.pdf,image/jpeg,image/png,image/webp';

    return (
        <div className="grid items-start gap-3 sm:grid-cols-[200px_1fr_auto]">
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
            <div className="grid gap-1">
                <Input
                    type="file"
                    accept={accept}
                    onChange={(event) =>
                        onChange({
                            ...row,
                            file: event.target.files?.[0] ?? null,
                        })
                    }
                    required
                />
                <InputError message={fileError} />
            </div>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                title={t('Remove')}
                onClick={onRemove}
            >
                <Trash2 className="size-4" />
            </Button>
        </div>
    );
}
