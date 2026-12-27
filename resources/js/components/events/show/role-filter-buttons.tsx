import { GraduationCap, Users } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RoleFilter } from './role-filter';

/** Buttons to show everyone, only athletes or only coaches. */
export function RoleFilterButtons({
    value,
    onChange,
    athleteCount,
    coachCount,
    compact = false,
}: {
    value: RoleFilter;
    onChange: (role: RoleFilter) => void;
    athleteCount: number;
    coachCount: number;
    /** Smaller and without borders, for above a table. */
    compact?: boolean;
}) {
    const { t } = useTranslation();
    const inactiveVariant = compact ? 'ghost' : 'outline';
    const sizeClass = cn('text-xs font-medium', compact ? 'h-7 px-2.5' : 'h-8');
    const iconClass = compact ? 'mr-1' : 'mr-1.5';
    const buttonProps = (role: RoleFilter): ComponentProps<typeof Button> => ({
        type: 'button',
        variant: value === role ? 'secondary' : inactiveVariant,
        size: 'sm',
        onClick: () => onChange(role),
    });

    return (
        <>
            <Button {...buttonProps('all')} className={sizeClass}>
                {t('All')} ({athleteCount + coachCount})
            </Button>
            <Button {...buttonProps('players')} className={sizeClass}>
                <Users className={iconClass} />
                {t('Athletes')} ({athleteCount})
            </Button>
            <Button
                {...buttonProps('coaches')}
                className={cn(
                    sizeClass,
                    value === 'coaches'
                        ? 'border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200'
                        : 'border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/40',
                    value === 'coaches' && compact && 'border',
                )}
            >
                <GraduationCap className={iconClass} />
                {t('Coaches')} ({coachCount})
            </Button>
        </>
    );
}
