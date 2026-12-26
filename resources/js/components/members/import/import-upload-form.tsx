import type { RefObject } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import type { TemplateType } from './template-picker';
import { TemplatePicker } from './template-picker';

export function ImportUploadForm({
    templateType,
    onTemplateTypeChange,
    fileInputRef,
    onFileChange,
    fileError,
}: {
    templateType: TemplateType;
    onTemplateTypeChange: (type: TemplateType) => void;
    fileInputRef: RefObject<HTMLInputElement | null>;
    onFileChange: (file: File | null) => void;
    fileError?: string;
}) {
    const { t } = useTranslation();

    return (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                <li>
                    {t(
                        'Download the sample template and fill in member data. Do not rename, reorder, or delete columns.',
                    )}
                </li>
                <li>
                    {t(
                        'Upload the filled file. Each row is imported in the background and ticked off here as it completes.',
                    )}
                </li>
            </ol>
            <TemplatePicker
                templateType={templateType}
                onChange={onTemplateTypeChange}
            />
            <div className="space-y-2">
                <Label htmlFor="member-import-file">
                    {t('Filled template file')}
                </Label>
                <Input
                    id="member-import-file"
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(event) =>
                        onFileChange(event.target.files?.[0] ?? null)
                    }
                />
                {fileError && (
                    <p className="text-sm text-destructive">{fileError}</p>
                )}
            </div>
        </div>
    );
}
