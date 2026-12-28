import { Camera, Images, Pencil, Trash2 } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { ParticipantRow } from './participant-rows';

export type ParticipantRowActionsProps = {
    row: ParticipantRow;
    editLabel: string;
    canChangePhotos: boolean;
    onShowPhotos: (row: ParticipantRow) => void;
    onEdit: (row: ParticipantRow) => void;
    onRecord: (row: ParticipantRow) => void;
    onRemove: (row: ParticipantRow) => void;
};

export function ParticipantRowActions({
    row,
    editLabel,
    canChangePhotos,
    onShowPhotos,
    onEdit,
    onRemove,
}: ParticipantRowActionsProps) {
    const { t } = useTranslation();
    const PhotosIcon = canChangePhotos ? Camera : Images;

    return (
        <div className="flex items-center justify-end gap-1">
            <ActionButton
                label={t('Photos')}
                className="relative text-muted-foreground hover:text-foreground"
                onClick={() => onShowPhotos(row)}
            >
                <PhotosIcon className="h-4 w-4" />
                <PhotoCount count={row.participation.media_files_count} />
            </ActionButton>
            {/* A team has one result, so only its first row can change it. */}
            {row.resultRowSpan > 0 && (
                <ActionButton label={editLabel} onClick={() => onEdit(row)}>
                    <Pencil className="h-4 w-4" />
                </ActionButton>
            )}
            <ActionButton
                label={t('Remove participant')}
                className="text-destructive hover:text-destructive"
                onClick={() => onRemove(row)}
            >
                <Trash2 className="h-4 w-4" />
            </ActionButton>
        </div>
    );
}

function ActionButton({
    label,
    className,
    children,
    ...props
}: ComponentProps<typeof Button> & { label: string }) {
    return (
        <Button
            variant="ghost"
            size="icon"
            className={cn('h-8 w-8', className)}
            title={label}
            {...props}
        >
            {children}
            <span className="sr-only">{label}</span>
        </Button>
    );
}

function PhotoCount({ count }: { count: number }) {
    if (count === 0) {
        return null;
    }

    return (
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-medium text-primary-foreground">
            {count > 9 ? '9+' : count}
        </span>
    );
}
