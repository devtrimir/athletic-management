import { useState } from 'react';
import {
    PrintOptions,
    PrintSectionChoices,
} from '@/components/print/profile/print-options';
import type { PrintSections } from '@/components/print/profile/use-print-sections';
import { Button } from '@/components/ui/button';
import { PRINT_SECTIONS } from './print-sections';
import type { SectionKey } from './print-sections';
import { usePrintText } from './use-print-text';

const TIMELINE_MODES = [
    { mode: 'story', label: 'Story timeline' },
    { mode: 'compact', label: 'Compact timeline' },
];

export function MemberPrintOptions({
    choice,
}: {
    choice: PrintSections<SectionKey>;
}) {
    const { text } = usePrintText();
    // The timeline currently looks the same in both modes.
    const [timelineMode, setTimelineMode] = useState('story');

    return (
        <PrintOptions>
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
            <PrintSectionChoices
                sections={PRINT_SECTIONS.map(({ key, label }) => ({
                    key,
                    label: text(label),
                }))}
                choice={choice}
            />
        </PrintOptions>
    );
}
