import { Download } from 'lucide-react';
import { show } from '@/actions/App/Http/Controllers/ExternalCoachDocumentController';
import { DocumentViewer } from '@/components/external-coaches/document-viewer';
import type { CoachDocument } from '@/components/external-coaches/document-viewer';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { documentTypeLabel } from '@/lib/external-coach-documents';

/** Uploaded documents of the coach, with buttons to view and download each. */
export function DocumentList({
    coachId,
    documents,
}: {
    coachId: number;
    documents: CoachDocument[];
}) {
    const { t } = useTranslation();

    if (documents.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                {t('No documents uploaded yet.')}
            </p>
        );
    }

    return (
        <div className="flex flex-wrap gap-2 text-sm">
            {documents.map((document) => (
                <span
                    key={document.id}
                    className="inline-flex items-center gap-1 rounded-md border py-0.5 pr-0.5 pl-2"
                >
                    {documentTypeLabel(document.type, t)} ·{' '}
                    {document.original_name}
                    <DocumentViewer coachId={coachId} document={document} />
                    <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        title={t('Download')}
                    >
                        <a
                            href={show.url(
                                {
                                    externalCoach: coachId,
                                    document: document.id,
                                },
                                { query: { download: 1 } },
                            )}
                        >
                            <Download className="size-4" />
                        </a>
                    </Button>
                </span>
            ))}
        </div>
    );
}
