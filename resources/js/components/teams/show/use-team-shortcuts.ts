import { useEffect } from 'react';

/** Ctrl/Cmd+Shift+M, H and D. Ignored while typing in a field. */
export function useTeamShortcuts({
    onAddMember,
    onAddCoach,
    onClone,
}: {
    onAddMember: () => void;
    onAddCoach: () => void;
    onClone: () => void;
}): void {
    useEffect(() => {
        const actions: Record<string, () => void> = {
            m: onAddMember,
            h: onAddCoach,
            d: onClone,
        };

        function onKeyDown(event: KeyboardEvent) {
            if (
                event.target instanceof HTMLInputElement ||
                event.target instanceof HTMLTextAreaElement
            ) {
                return;
            }

            const action = actions[event.key.toLowerCase()];

            if (
                !action ||
                !event.shiftKey ||
                !(event.metaKey || event.ctrlKey)
            ) {
                return;
            }

            event.preventDefault();
            action();
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onAddMember, onAddCoach, onClone]);
}
