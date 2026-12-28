import { router } from '@inertiajs/react';
import { Download, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    destroy,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachDocumentController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { IconTile } from '@/components/shared/color-icon';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { documentTypeLabel } from '@/lib/external-coach-documents';
import { fileSizeLabel } from '@/lib/utils';
import { DocumentBox } from './document-box';
import { documentTypeIcon } from './document-type-icon';
import { DocumentViewer } from './document-viewer';
import type { CoachDocument } from './document-viewer';

export function SavedDocumentCard({
    coachId,
    document,
    canRemove,
}: {
    coachId: number;
    document: CoachDocument;
    canRemove: boolean;
}) {
    const { t } = useTranslation();
    const [isConfirming, setIsConfirming] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const ids = { externalCoach: coachId, document: document.id };

    function remove(): void {
        router.delete(destroy.url(ids), {
            preserveScroll: true,
            onStart: () => setIsRemoving(true),
            onSuccess: () => setIsConfirming(false),
            onFinish: () => setIsRemoving(false),
        });
    }

    return (
        <DocumentBox
            picture={
                <IconTile
                    icon={documentTypeIcon(document.type)}
                    className="size-11"
                />
            }
            cornerButton={
                canRemove && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground hover:text-destructive"
                        title={t('Remove')}
                        onClick={() => setIsConfirming(true)}
                    >
                        <Trash2 />
                    </Button>
                )
            }
            footer={
                <div className="grid grid-cols-2 gap-1">
                    <DocumentViewer coachId={coachId} document={document} />
                    <Button asChild variant="ghost" size="sm">
                        <a href={show.url(ids, { query: { download: 1 } })}>
                            <Download />
                            {t('Download')}
                        </a>
                    </Button>
                </div>
            }
        >
            <p className="text-sm leading-snug font-semibold">
                {documentTypeLabel(document.type, t)}
            </p>
            <a
                href={show.url(ids)}
                target="_blank"
                rel="noreferrer"
                title={document.original_name}
                className="block truncate text-xs text-muted-foreground hover:text-primary hover:underline"
            >
                {document.original_name}
            </a>
            <p className="text-xs text-muted-foreground">
                {[
                    fileSizeLabel(document.size_bytes),
                    formatDate(document.created_at),
                ]
                    .filter(Boolean)
                    .join(' · ')}
            </p>
            <ConfirmationDialog
                open={isConfirming}
                onOpenChange={setIsConfirming}
                variant="destructive"
                title={t('Remove document?')}
                description={`${documentTypeLabel(document.type, t)}: ${document.original_name}. ${t('This cannot be undone.')}`}
                confirmLabel={t('Remove')}
                processing={isRemoving}
                onConfirm={remove}
            />
        </DocumentBox>
    );
}
