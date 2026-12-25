import { GraduationCap, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RoleFilter } from './candidate-filter';

export function RoleFilterButtons({
    value,
    onChange,
    athleteCount,
    coachCount,
}: {
    value: RoleFilter;
    onChange: (role: RoleFilter) => void;
    athleteCount: number;
    coachCount: number;
}) {
    const { t } = useTranslation();
    const buttonProps = (role: RoleFilter) => ({
        type: 'button' as const,
        variant: value === role ? ('secondary' as const) : ('outline' as const),
        size: 'sm' as const,
        onClick: () => onChange(role),
    });

    return (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <Button {...buttonProps('all')} className="h-8 text-xs font-medium">
                {t('All')} ({athleteCount + coachCount})
            </Button>
            <Button
                {...buttonProps('players')}
                className="h-8 text-xs font-medium"
            >
                <Users className="mr-1.5 h-3.5 w-3.5" />
                {t('Athletes')} ({athleteCount})
            </Button>
            <Button
                {...buttonProps('coaches')}
                className={cn(
                    'h-8 text-xs font-medium',
                    value === 'coaches'
                        ? 'border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200'
                        : 'border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/40',
                )}
            >
                <GraduationCap className="mr-1.5 h-3.5 w-3.5" />
                {t('Coaches')} ({coachCount})
            </Button>
        </div>
    );
}
