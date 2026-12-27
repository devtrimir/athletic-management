import { Search } from 'lucide-react';
import { useState } from 'react';
import { EvidenceSection } from '@/components/shared/promotions/evidence-section';
import { SelectedEvidence } from '@/components/shared/promotions/selected-evidence';
import type { PromotionMode } from '@/components/shared/promotions/types';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { EvidenceGroupCard } from './evidence-group-card';
import {
    buildEvidenceOptions,
    filterEvidence,
    groupByTournament,
} from './evidence-options';
import type { CoachedSessionOption } from './types';

/** Chooses the coached events that justify the promotion or reward. */
export function EvidencePicker({
    sessions,
    mode,
    usageMode,
    promotionId,
    selectedKeys,
    onToggle,
    onClear,
}: {
    sessions: CoachedSessionOption[];
    mode: PromotionMode;
    /** The kind of record for which events that are already used cannot be chosen again. */
    usageMode: PromotionMode;
    promotionId: number | undefined;
    selectedKeys: string[];
    onToggle: (key: string) => void;
    onClear: () => void;
}) {
    const { t } = useTranslation();
    const [sessionId, setSessionId] = useState('all');
    const [search, setSearch] = useState('');
    const options = buildEvidenceOptions(sessions, t);
    const groups = groupByTournament(
        filterEvidence(options, sessionId, search),
    );
    const selectedItems = selectedKeys.flatMap((key) => {
        const option = options.find((item) => item.key === key);

        return option
            ? [{ ...option, medalType: Object.keys(option.medalCounts)[0] }]
            : [];
    });

    return (
        <EvidenceSection
            description={
                mode === 'reward'
                    ? t(
                          'Select the tournament event achievements justifying this cash reward.',
                      )
                    : t(
                          'Select the tournament event achievements justifying this promotion.',
                      )
            }
            selectedCount={selectedKeys.length}
            filters={
                <div className="flex flex-wrap items-center gap-2">
                    {sessions.length > 1 && (
                        <SessionSelect
                            sessions={sessions}
                            value={sessionId}
                            onChange={setSessionId}
                        />
                    )}
                    <div className="relative">
                        <Search className="absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('Search events or tournaments…')}
                            className="h-8 w-44 pl-8 text-xs sm:w-56"
                        />
                    </div>
                </div>
            }
        >
            {groups.length === 0 ? (
                <div className="rounded-md border border-dashed p-6 text-center text-xs text-muted-foreground">
                    {t(
                        'No tournament achievements found for the selected session or search filter.',
                    )}
                </div>
            ) : (
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                    {groups.map((group) => (
                        <EvidenceGroupCard
                            key={group.key}
                            group={group}
                            mode={usageMode}
                            promotionId={promotionId}
                            selectedKeys={selectedKeys}
                            onToggle={onToggle}
                        />
                    ))}
                </div>
            )}

            <SelectedEvidence
                items={selectedItems}
                selectedCount={selectedKeys.length}
                onRemove={onToggle}
                onClear={onClear}
            />
        </EvidenceSection>
    );
}

function SessionSelect({
    sessions,
    value,
    onChange,
}: {
    sessions: CoachedSessionOption[];
    value: string;
    onChange: (sessionId: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue placeholder={t('Session')} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">{t('All sessions')}</SelectItem>
                {sessions.map(({ session }) => (
                    <SelectItem key={session.id} value={String(session.id)}>
                        {session.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
