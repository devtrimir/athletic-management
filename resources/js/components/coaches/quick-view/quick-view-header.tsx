import { Badge } from '@/components/ui/badge';
import { SheetTitle } from '@/components/ui/sheet';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';
import { teamStatusLabel } from './helpers';
import type { CoachPreview } from './types';

export function QuickViewHeader({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();

    return (
        <>
            <SheetTitle className="text-lg">{data.full_name}</SheetTitle>
            <div className="flex flex-wrap items-center gap-2 pt-1">
                {data.display_name && (
                    <span className="text-xs text-muted-foreground">
                        {data.display_name}
                    </span>
                )}
                {data.pno && (
                    <span className="font-mono text-xs text-muted-foreground">
                        {data.pno}
                    </span>
                )}
                <Badge
                    variant={
                        data.team_activity_status === 'active'
                            ? 'default'
                            : 'outline'
                    }
                    className="ml-auto"
                >
                    {teamStatusLabel(data, t)}
                </Badge>
                {data.coach_status && (
                    <Badge variant="outline">
                        {t('Profile')}: {statusLabel(data.coach_status, t)}
                    </Badge>
                )}
            </div>
        </>
    );
}
