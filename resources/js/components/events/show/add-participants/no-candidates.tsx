import { Search, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconTile } from '@/components/shared/color-icon';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Explains why there is nobody to choose from. */
export function NoCandidates({
    sportName,
    hasTeams,
    hasCandidates,
    onResetFilter,
}: {
    sportName?: string;
    hasTeams: boolean;
    hasCandidates: boolean;
    onResetFilter: () => void;
}) {
    const { t } = useTranslation();

    if (!hasTeams) {
        return (
            <Message
                icon={Users}
                title={t('No active teams found for this event.')}
            >
                <Hint>
                    {sportName
                        ? t(
                              'Create or activate a :sport team for this session first.',
                          ).replace(':sport', sportName)
                        : t('Set the event sport before adding participants.')}
                </Hint>
            </Message>
        );
    }

    if (!hasCandidates) {
        return (
            <Message
                icon={Users}
                title={t('No eligible athletes left to add.')}
            >
                <Hint>
                    {t(
                        'Everyone on the matching active roster is already added or filtered out by the event gender.',
                    )}
                </Hint>
            </Message>
        );
    }

    return (
        <Message
            icon={Search}
            title={t('No roster members match the filters.')}
        >
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResetFilter}
            >
                {t('Reset filters')}
            </Button>
        </Message>
    );
}

function Message({
    icon,
    title,
    children,
}: {
    icon: LucideIcon;
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <IconTile icon={icon} className="size-11 rounded-full" />
            <p className="text-sm font-medium">{title}</p>
            {children}
        </div>
    );
}

function Hint({ children }: { children: ReactNode }) {
    return <p className="max-w-md text-sm text-muted-foreground">{children}</p>;
}
