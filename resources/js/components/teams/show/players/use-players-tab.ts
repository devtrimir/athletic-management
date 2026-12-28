import { useState } from 'react';
import type { MemberOption } from '@/components/member-picker';
import { useIdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';
import { EMPTY_ROSTER_FILTER } from '../roster-filter';
import type { RosterFilter } from '../roster-filter';

const HIGHLIGHT_MS = 6500;

/**
 * Players tab state. The page holds it because a tab's content is unmounted
 * when another tab opens, and adding a member can start from any tab.
 */
export function usePlayersTab(openPlayersTab: () => void) {
    const { t } = useTranslation();
    const [filter, setFilter] = useState<RosterFilter>(EMPTY_ROSTER_FILTER);
    const [movementOpen, setMovementOpen] = useState(false);
    const [highlightedIds, setHighlightedIds] = useState<Set<number>>(
        new Set(),
    );
    const selection = useIdSelection();
    const removedSelection = useIdSelection();

    function showMembers(memberIds: number[]) {
        openPlayersTab();
        setHighlightedIds(new Set(memberIds));
        window.setTimeout(() => setHighlightedIds(new Set()), HIGHLIGHT_MS);
    }

    function handleAdded(added: MemberOption[]) {
        const [first] = added;

        showMembers(added.map((member) => member.id));
        selection.clear();

        // Waits for the players tab to be on screen.
        window.setTimeout(() => {
            document
                .getElementById(`team-member-${first?.id}`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 250);

        toast.success(
            added.length > 1
                ? t(':count members added to team.').replace(
                      ':count',
                      String(added.length),
                  )
                : t(':name added to team.').replace(
                      ':name',
                      first?.full_name ?? t('Member'),
                  ),
        );
    }

    return {
        filter,
        setFilter,
        movementOpen,
        setMovementOpen,
        highlightedIds,
        selection,
        removedSelection,
        showMembers,
        handleAdded,
    };
}

export type PlayersTabState = ReturnType<typeof usePlayersTab>;
