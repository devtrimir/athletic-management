import { RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { DropArea } from './drop-area';
import { FileButton } from './file-button';
import { FileRow } from './file-row';
import { fileProblem } from './file-rules';
import type { FileRule } from './file-rules';
import type { Progress } from './upload-progress';
import { useFileDrop } from './use-file-drop';

type Props = {
    /** What to upload, shown while no file is chosen. */
    title: string;
    rule: FileRule;
    file: File | null;
    onChange: (file: File | null) => void;
    /** Name of the file already on the record, which stays unless a new one is chosen. */
    savedName?: string | null;
    note?: string;
    variant?: 'row' | 'area';
    /** Progress of the form that sends the file. */
    progress?: Progress;
    /** Error from the server. */
    error?: string;
};

/** Field for one file of a form: choose or drop it, then replace or remove it. */
export function FileUpload({
    title,
    rule,
    file,
    onChange,
    savedName,
    note,
    variant,
    progress = null,
    error,
}: Props) {
    const { t } = useTranslation();
    const [problem, setProblem] = useState<string | null>(null);
    const savedNote =
        savedName &&
        t('Current file: :name — choose a file to replace').replace(
            ':name',
            savedName,
        );

    function chooseFile([chosen]: File[]): void {
        if (!chosen) {
            return;
        }

        const chosenProblem = fileProblem(chosen, rule, t);
        setProblem(chosenProblem);

        if (!chosenProblem) {
            onChange(chosen);
        }
    }

    function removeFile(): void {
        setProblem(null);
        onChange(null);
    }

    return (
        <div className="grid min-w-0 gap-2">
            {file ? (
                <ChosenFile
                    file={file}
                    rule={rule}
                    progress={progress}
                    onFiles={chooseFile}
                    onRemove={removeFile}
                />
            ) : (
                <DropArea
                    title={title}
                    rule={rule}
                    note={savedNote || note}
                    variant={variant}
                    onFiles={chooseFile}
                />
            )}
            <InputError message={problem ?? error} />
        </div>
    );
}

function ChosenFile({
    file,
    rule,
    progress,
    onFiles,
    onRemove,
}: {
    file: File;
    rule: FileRule;
    progress: Progress;
    onFiles: (files: File[]) => void;
    onRemove: () => void;
}) {
    const { t } = useTranslation();
    const isSending = progress !== null;
    const { isDragging, dropProps } = useFileDrop({
        onFiles,
        disabled: isSending,
    });

    return (
        <div {...dropProps} className="@container min-w-0">
            <FileRow
                file={file}
                progress={progress}
                className={cn(isDragging && 'border-primary bg-primary/5')}
            >
                {!isSending && (
                    <div className="flex shrink-0 items-center gap-1">
                        <FileButton rule={rule} onFiles={onFiles}>
                            <RefreshCw />
                            <span className="sr-only @sm:not-sr-only">
                                {t('Replace')}
                            </span>
                        </FileButton>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            title={t('Remove chosen file')}
                            onClick={onRemove}
                        >
                            <X />
                        </Button>
                    </div>
                )}
            </FileRow>
        </div>
    );
}
