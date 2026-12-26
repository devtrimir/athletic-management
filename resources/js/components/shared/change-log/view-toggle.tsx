import { AlignLeft, GitBranch, LayoutList } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useTranslation } from '@/hooks/use-translation';
import type { ViewMode } from './use-view-mode';

export function ViewToggle({
    view,
    onChange,
}: {
    view: ViewMode;
    onChange: (value: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <ToggleGroup
            type="single"
            value={view}
            onValueChange={onChange}
            variant="outline"
            size="sm"
        >
            <ToggleGroupItem value="timeline" aria-label={t('Timeline')}>
                <GitBranch className="size-3.5" />
            </ToggleGroupItem>
            <ToggleGroupItem value="table" aria-label={t('Table')}>
                <LayoutList className="size-3.5" />
            </ToggleGroupItem>
            <ToggleGroupItem value="compact" aria-label={t('Compact')}>
                <AlignLeft className="size-3.5" />
            </ToggleGroupItem>
        </ToggleGroup>
    );
}
