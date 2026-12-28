import { Combobox } from '@/components/combobox';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import type { QuickAddAchievementForm } from './types';
import type { QuickAddAchievement } from './use-quick-add-achievement';

export function ResultStep({ quickAdd }: { quickAdd: QuickAddAchievement }) {
    const { t } = useTranslation();
    const { form, setField } = quickAdd;

    return (
        <div className="rounded-md border p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold">
                        {t('Step 3: Medal and result')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Record the medal or position after participation is resolved.',
                        )}
                    </p>
                    {form.event_type === 'team' && (
                        <p className="text-xs text-muted-foreground">
                            {t(
                                'In a team event, everyone who took part with the team gets the same medal, position and record.',
                            )}
                        </p>
                    )}
                </div>
                <Badge variant="outline">{t('Result')}</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label>{t('Medal')}</Label>
                    <Combobox
                        value={form.medal_type}
                        onValueChange={(value) => {
                            const nextMedal =
                                value === '__no_medal__'
                                    ? ''
                                    : (value as QuickAddAchievementForm['medal_type']);

                            setField('medal_type', nextMedal);

                            if (nextMedal === 'GOLD') {
                                setField('position', '1');
                            } else if (nextMedal === 'SILVER') {
                                setField('position', '2');
                            } else if (nextMedal === 'BRONZE') {
                                setField('position', '3');
                            }
                        }}
                        items={[
                            {
                                value: '__no_medal__',
                                label: t('No medal'),
                            },
                            { value: 'GOLD', label: t('Gold') },
                            {
                                value: 'SILVER',
                                label: t('Silver'),
                            },
                            {
                                value: 'BRONZE',
                                label: t('Bronze'),
                            },
                            {
                                value: 'MERIT',
                                label: t('Merit'),
                            },
                        ]}
                        placeholder={t('Select medal')}
                        searchPlaceholder={t('Search medals')}
                        emptyMessage={t('No medals found')}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Position')}</Label>
                    <Input
                        type="number"
                        value={form.position}
                        min={1}
                        max={20}
                        onChange={(e) => {
                            setField('position', e.target.value);
                        }}
                    />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <Label>{t('Remarks')}</Label>
                    <Input
                        value={form.remarks}
                        onChange={(e) => {
                            setField('remarks', e.target.value);
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
