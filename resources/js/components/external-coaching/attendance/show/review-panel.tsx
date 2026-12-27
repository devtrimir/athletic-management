import { ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { PanelHeading } from './panel';
import { ReviewForm } from './review-form';
import type { ReviewFormProps } from './review-form';

export function ReviewPanel(props: ReviewFormProps) {
    const { t } = useTranslation();

    return (
        <aside className="space-y-4 xl:sticky xl:top-4">
            <div className="space-y-4 rounded-lg border bg-card p-4">
                <PanelHeading
                    icon={ShieldCheck}
                    title={t('Review action')}
                    description={t(
                        'Update the verification outcome for this attendance.',
                    )}
                    className="pb-3"
                />
                {props.reviewActions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'No review actions are available for this attendance.',
                        )}
                    </p>
                ) : (
                    <ReviewForm {...props} />
                )}
            </div>
        </aside>
    );
}
