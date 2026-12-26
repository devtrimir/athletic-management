import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { sectionNames } from './roster-sections';
import { SectionCheckboxes } from './section-checkboxes';
import type { TeamExportState } from './use-team-export';

export function ExportTeamsDialog({
    teamExport,
    selectedCount,
    totalCount,
}: {
    teamExport: TeamExportState;
    selectedCount: number;
    totalCount: number;
}) {
    const { t } = useTranslation();
    const { open, setOpen, sections, setSections, allowRemoved } = teamExport;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Export teams')}</DialogTitle>
                    <DialogDescription>
                        {selectedCount > 0
                            ? t('Exporting :n selected teams.').replace(
                                  ':n',
                                  String(selectedCount),
                              )
                            : t('Exporting all :count teams.').replace(
                                  ':count',
                                  String(totalCount),
                              )}
                    </DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-y-auto py-2">
                    <p className="mb-3 text-sm font-medium">
                        {t('Select roster sections')}
                    </p>
                    <SectionCheckboxes
                        idPrefix="export-section"
                        className="grid grid-cols-2 gap-2"
                        sections={sections}
                        onChange={setSections}
                        showRemoved={allowRemoved}
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        {t('Cancel')}
                    </Button>
                    <Button
                        disabled={
                            sectionNames(sections, allowRemoved).length === 0
                        }
                        onClick={() => {
                            window.location.href = teamExport.url('roster');
                            setOpen(false);
                        }}
                    >
                        <Download className="mr-1.5 h-4 w-4" />
                        {t('Download Excel')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
