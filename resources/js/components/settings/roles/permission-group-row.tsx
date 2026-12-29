import { usePage } from '@inertiajs/react';
import { SwitchTile } from '@/components/shared/switch-tile';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { PermissionGroup } from './permission-groups';

/** One group: its name, how many are chosen, and a switch for each permission. */
export function PermissionGroupRow({
    group,
    selectedIds,
    isLocked,
    onChange,
}: {
    group: PermissionGroup;
    selectedIds: number[];
    isLocked: boolean;
    onChange: (selectedIds: number[]) => void;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;

    const label = t(group.label);
    const groupIds = group.permissions.map(({ id }) => id);
    const chosenCount = groupIds.filter((id) =>
        selectedIds.includes(id),
    ).length;
    const isAllChosen = chosenCount === groupIds.length;

    function setChosen(ids: number[], isChosen: boolean): void {
        const others = selectedIds.filter((id) => !ids.includes(id));
        onChange(isChosen ? [...others, ...ids] : others);
    }

    return (
        <fieldset
            disabled={isLocked}
            aria-label={label}
            className="grid gap-x-6 gap-y-3 px-6 py-4 @2xl:grid-cols-[11rem_minmax(0,1fr)]"
        >
            <div className="flex items-baseline justify-between gap-3 @2xl:flex-col @2xl:justify-start @2xl:gap-1 @2xl:pt-2">
                <p className="text-sm font-medium">
                    {label}
                    <span className="ml-2 text-xs font-normal text-muted-foreground tabular-nums">
                        {chosenCount}/{groupIds.length}
                    </span>
                </p>
                {!isLocked && groupIds.length > 1 && (
                    <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto p-0 text-xs"
                        onClick={() => setChosen(groupIds, !isAllChosen)}
                    >
                        {isAllChosen ? t('Deselect all') : t('Select all')}
                        <span className="sr-only">: {label}</span>
                    </Button>
                )}
            </div>
            <div className="grid content-start gap-2 @lg:grid-cols-2 @4xl:grid-cols-3">
                {group.permissions.map((permission) => (
                    <SwitchTile
                        key={permission.id}
                        label={
                            locale === 'hi'
                                ? permission.name_hi
                                : permission.name_en
                        }
                        isOn={selectedIds.includes(permission.id)}
                        onChange={(isChosen) =>
                            setChosen([permission.id], isChosen)
                        }
                    />
                ))}
            </div>
        </fieldset>
    );
}
