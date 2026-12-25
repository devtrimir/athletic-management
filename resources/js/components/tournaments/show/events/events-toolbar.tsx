import { FileDown, Plus, Printer } from 'lucide-react';
import { useState } from 'react';
import {
    eventsExport,
    eventsReport,
} from '@/actions/App/Http/Controllers/TournamentExportController';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { openInNewTab } from '@/lib/open-in-new-tab';
import type { EventFiltersState } from '../use-event-filters';

const PRINTS = [
    { type: 'detail', label: 'Print detail report' },
    { type: 'summary', label: 'Print summary report' },
    { type: 'medal_log', label: 'Print medal log' },
    { type: 'sport_medal_log', label: 'Print sport medal log' },
];

const EXPORTS = [
    { type: 'detail', label: 'Export detail (Excel)' },
    { type: 'summary', label: 'Export summary (Excel)' },
];

/** Heading of the events tab. The prints and exports contain the filtered events. */
export function EventsToolbar({
    tournamentId,
    withFilters,
    onAdd,
}: {
    tournamentId: number;
    withFilters: EventFiltersState['withFilters'];
    onAdd: () => void;
}) {
    const { t } = useTranslation();
    const [orientation, setOrientation] = useState('landscape');

    function printReport(type: string): void {
        openInNewTab(
            withFilters(eventsReport.url(tournamentId), {
                print_orientation: orientation,
                report_type: type,
            }),
        );
    }

    function exportReport(type: string): void {
        window.location.assign(
            withFilters(eventsExport.url(tournamentId), { report_type: type }),
        );
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-3">
            <div>
                <h2 className="text-base font-semibold">
                    {t('Tournament events')}
                </h2>
                <p className="text-sm text-muted-foreground">
                    {t(
                        'Manage event structure, classifications, and participation coverage.',
                    )}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <OrientationSelect
                    value={orientation}
                    onChange={setOrientation}
                />
                {PRINTS.map(({ type, label }) => (
                    <Button
                        key={type}
                        size="sm"
                        variant="outline"
                        onClick={() => printReport(type)}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t(label)}
                    </Button>
                ))}
                {EXPORTS.map(({ type, label }) => (
                    <Button
                        key={type}
                        size="sm"
                        variant="outline"
                        onClick={() => exportReport(type)}
                    >
                        <FileDown className="mr-1.5 h-4 w-4" />
                        {t(label)}
                    </Button>
                ))}
                <Button size="sm" onClick={onAdd}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('Add event')}
                </Button>
            </div>
        </div>
    );
}

function OrientationSelect({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-2">
            <Label
                htmlFor="event-report-orientation"
                className="text-xs text-muted-foreground"
            >
                {t('Orientation')}
            </Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger
                    id="event-report-orientation"
                    className="h-9 w-36"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="landscape">{t('Landscape')}</SelectItem>
                    <SelectItem value="portrait">{t('Portrait')}</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}
