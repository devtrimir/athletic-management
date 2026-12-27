import {
    destroy,
    store,
    update,
} from '@/actions/App/Http/Controllers/TeamInchargeController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { InchargeHistoryRow, InchargeOption } from '../show/types';
import { CurrentInchargeCard } from './current-incharge-card';
import {
    AssignInchargeDialog,
    ChangeInchargeDialog,
    RemoveInchargeDialog,
} from './incharge-dialogs';
import { InchargeHistory } from './incharge-history';
import type { CurrentIncharge } from './types';
import { useInchargeForm } from './use-incharge-form';

const EMPTY_ASSIGN = {
    incharge_id: '',
    assigned_at: '',
    assignment_reason: '',
    remarks: '',
};
const EMPTY_CHANGE = { ...EMPTY_ASSIGN, removal_reason: '' };
const EMPTY_REMOVE = { removed_at: '', removal_reason: '', remarks: '' };

/** The in-charge tab of a team: who is in charge, the history, and the dialogs to change it. */
export function TeamInchargePanel({
    teamId,
    teamIsActive,
    currentAssignment,
    history = [],
    incharges,
}: {
    teamId: number;
    teamIsActive: boolean;
    currentAssignment: CurrentIncharge | null;
    history?: InchargeHistoryRow[];
    incharges: InchargeOption[];
}) {
    const { t } = useTranslation();
    const assign = useInchargeForm('assign', store(teamId), EMPTY_ASSIGN);
    const change = useInchargeForm('change', update(teamId), EMPTY_CHANGE);
    const remove = useInchargeForm('remove', destroy(teamId), EMPTY_REMOVE);

    function openChange() {
        const currentId = currentAssignment?.incharge_id;

        change.open({ incharge_id: currentId ? String(currentId) : '' });
    }

    const actions = currentAssignment ? (
        <>
            <Button
                variant="outline"
                onClick={openChange}
                disabled={!teamIsActive}
            >
                {t('Change team prabhari')}
            </Button>
            <Button variant="destructive" onClick={() => remove.open()}>
                {t('Remove team prabhari')}
            </Button>
        </>
    ) : (
        <Button onClick={() => assign.open()} disabled={!teamIsActive}>
            {t('Assign team prabhari')}
        </Button>
    );

    return (
        <div className="space-y-5">
            <CurrentInchargeCard
                current={currentAssignment}
                history={history}
                teamIsActive={teamIsActive}
                actions={actions}
            />
            <InchargeHistory history={history} />
            <div className="rounded-xl border border-dashed border-border/40 bg-muted/30 p-3 text-xs text-muted-foreground">
                {teamIsActive
                    ? t(
                          'Use assign, change, or remove actions to keep the incharge history accurate.',
                      )
                    : t(
                          'This team is inactive. No assignment actions are allowed.',
                      )}
            </div>

            <AssignInchargeDialog form={assign} incharges={incharges} />
            <ChangeInchargeDialog form={change} incharges={incharges} />
            <RemoveInchargeDialog form={remove} current={currentAssignment} />
        </div>
    );
}
