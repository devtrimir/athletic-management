import type { RosterTeam, Session } from '@/components/teams/show/types';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { BackfillAthletes } from './backfill-athletes';
import { BackfillFields } from './backfill-fields';
import { BackfillPreviewTable } from './backfill-preview-table';
import { useBackfill } from './use-backfill';

type BackfillFormProps = {
    team: RosterTeam;
    sessions: Session[];
    selectedSessionId: number | null;
    onClose: () => void;
};

function BackfillForm({
    team,
    sessions,
    selectedSessionId,
    onClose,
}: BackfillFormProps) {
    const { t } = useTranslation();
    const backfill = useBackfill({ team, selectedSessionId, onSaved: onClose });
    const { preview, runPreview, previewing, apply, applying } = backfill;
    // Blocked rows are skipped by the server.
    const applicableRows = preview
        ? preview.summary.ready + preview.summary.warning
        : 0;

    return (
        <form onSubmit={runPreview} className="space-y-5">
            <BackfillFields backfill={backfill} sessions={sessions} />
            <BackfillAthletes backfill={backfill} team={team} />
            {preview && <BackfillPreviewTable preview={preview} />}
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" variant="secondary" disabled={previewing}>
                    {t('Preview')}
                </Button>
                <Button
                    type="button"
                    disabled={applicableRows === 0 || applying}
                    onClick={apply}
                >
                    {applicableRows > 0
                        ? t('Apply (:count)').replace(
                              ':count',
                              String(applicableRows),
                          )
                        : t('Apply')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function BackfillMembersDialog({
    open,
    onOpenChange,
    ...formProps
}: Omit<BackfillFormProps, 'onClose'> & {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-4xl"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>{t('Backfill old roster')}</DialogTitle>
                </DialogHeader>
                {/* Exists only while the dialog is open, so each opening starts empty. */}
                <BackfillForm
                    {...formProps}
                    onClose={() => onOpenChange(false)}
                />
            </DialogContent>
        </Dialog>
    );
}
