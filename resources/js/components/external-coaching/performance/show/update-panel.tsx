import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { index } from '@/actions/App/Http/Controllers/ExternalCoachPerformanceUpdateController';
import { LabelledValue } from '@/components/shared/labelled-value';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/translate-value';
import type { UpdateDetails } from './types';

/** The report of the coach as it is stored now. */
export function UpdatePanel({ update }: { update: UpdateDetails }) {
    const { t } = useTranslation();
    const facts: [string, string | number][] = [
        ['Date', update.update_date],
        ['External coach', update.external_coach.name],
        ['Performance level', translateValue(update.performance_level, t)],
        ['Performance score', update.performance_score ?? '-'],
    ];
    const notes: [string, string | null][] = [
        ['Training summary', update.training_summary],
        ['Improvement notes', update.improvement_notes],
        ['Injury or fitness notes', update.injury_or_fitness_notes],
        ['Next focus', update.next_focus],
        ['Review remarks', update.review_remarks],
    ];

    return (
        <section className="space-y-4 rounded-lg border p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">
                        {t('Review performance update')}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {update.member.full_name} · {update.sport.name}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">
                        {translateValue(update.review_status, t)}
                    </Badge>
                    <Button asChild variant="outline" size="sm">
                        <Link href={index.url()}>
                            <ArrowLeft className="size-4" />
                            {t('Back')}
                        </Link>
                    </Button>
                </div>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
                {facts.map(([label, value]) => (
                    <div key={label}>
                        <dt className="text-muted-foreground">{t(label)}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>

            <div className="space-y-3">
                {notes.map(
                    ([label, note]) =>
                        note && (
                            <LabelledValue
                                key={label}
                                label={t(label)}
                                value={note}
                            />
                        ),
                )}
            </div>
        </section>
    );
}
