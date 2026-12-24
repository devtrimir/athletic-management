import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { PRINT_SECTIONS } from './print-sections';
import type { SectionKey } from './print-sections';
import { usePrintText } from './use-print-text';

const TIMELINE_MODES = [
    { mode: 'story', label: 'Story timeline' },
    { mode: 'compact', label: 'Compact timeline' },
];

/** On-screen choices for the print; hidden on paper. */
export function PrintOptions({
    selectedSections,
    onToggleSection,
}: {
    selectedSections: SectionKey[];
    onToggleSection: (section: SectionKey) => void;
}) {
    const { text } = usePrintText();
    // The timeline currently looks the same in both modes.
    const [timelineMode, setTimelineMode] = useState('story');

    return (
        <div className="grid gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-3 print:hidden">
            <div className="text-sm font-semibold text-foreground">
                {text('Print options')}
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {TIMELINE_MODES.map(({ mode, label }) => (
                    <Button
                        key={mode}
                        type="button"
                        variant={timelineMode === mode ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setTimelineMode(mode)}
                    >
                        {text(label)}
                    </Button>
                ))}
            </div>
            <div className="flex flex-wrap gap-2">
                {PRINT_SECTIONS.map(({ key, label }) => (
                    <label
                        key={key}
                        className="flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-sm"
                    >
                        <Checkbox
                            checked={selectedSections.includes(key)}
                            onCheckedChange={() => onToggleSection(key)}
                        />
                        <span>{text(label)}</span>
                    </label>
                ))}
            </div>
        </div>
    );
}
