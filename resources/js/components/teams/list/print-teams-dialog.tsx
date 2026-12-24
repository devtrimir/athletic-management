import { Printer } from 'lucide-react';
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
import { SectionCheckboxes } from './section-checkboxes';
import type { PageMode, TeamPrintState } from './use-team-print';

const PAGE_MODES: { value: PageMode; label: string }[] = [
    { value: 'portrait', label: 'Portrait' },
    { value: 'landscape', label: 'Landscape' },
];

export function PrintTeamsDialog({ teamPrint }: { teamPrint: TeamPrintState }) {
    const { t } = useTranslation();
    const { open, setOpen, team, pageMode, setPageMode } = teamPrint;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {team ? t('Print team') : t('Print teams')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('Select what you want to print.')}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-2">
                    <p className="text-sm font-medium">
                        {team
                            ? team.name || t('Team')
                            : t('All teams in selected session')}
                    </p>
                    <SectionCheckboxes
                        idPrefix="team-print"
                        className="space-y-2"
                        sections={teamPrint.sections}
                        onChange={teamPrint.setSections}
                        showRemoved={teamPrint.showRemoved}
                    />
                    <div className="space-y-2 pt-2">
                        <p className="text-sm font-medium">{t('Page mode')}</p>
                        <div className="flex items-center gap-4">
                            {PAGE_MODES.map(({ value, label }) => (
                                <label
                                    key={value}
                                    className="inline-flex items-center gap-1.5 text-sm"
                                >
                                    <input
                                        type="radio"
                                        name="team-print-page-mode"
                                        value={value}
                                        checked={pageMode === value}
                                        onChange={() => setPageMode(value)}
                                    />
                                    <span>{t(label)}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        {t('Cancel')}
                    </Button>
                    <Button
                        disabled={!teamPrint.canPrint}
                        onClick={teamPrint.print}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
