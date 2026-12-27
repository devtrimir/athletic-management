import { Form, Link } from '@inertiajs/react';
import { useState } from 'react';
import {
    index,
    review,
} from '@/actions/App/Http/Controllers/ExternalCoachPerformanceUpdateController';
import { FormField } from '@/components/shared/form-field';
import { OptionSelect } from '@/components/shared/option-select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { ReportFields } from '../report-fields';
import type { UpdateDetails } from './types';

const ACTION_LABELS: Record<string, string> = {
    accept: 'Accept',
    reject: 'Reject',
    correct: 'Correct the update',
    lock: 'Lock',
};

export function ReviewForm({
    update,
    reviewActions,
    performanceLevels,
}: {
    update: UpdateDetails;
    /** What this user may do with the update. */
    reviewActions: string[];
    performanceLevels: string[];
}) {
    const { t } = useTranslation();
    const [action, setAction] = useState('');
    // The same rule as in ReviewExternalCoachPerformanceUpdateRequest.
    const remarksRequired = action === 'reject';

    return (
        <Form
            {...review.form(update.id)}
            // Inertia keeps this page after a save.
            onSuccess={() => setAction('')}
            className="h-fit space-y-4 rounded-lg border bg-card p-4"
        >
            {({ errors, processing }) => (
                <>
                    <input type="hidden" name="action" value={action} />
                    <FormField
                        label={t('Action')}
                        htmlFor="action"
                        error={errors.action}
                    >
                        <OptionSelect
                            id="action"
                            value={action}
                            options={reviewActions.map((value) => ({
                                value,
                                label: ACTION_LABELS[value] ?? value,
                            }))}
                            placeholder={t('Select action')}
                            required
                            className="w-full"
                            onChange={setAction}
                        />
                    </FormField>

                    {action === 'correct' && (
                        <ReportFields
                            report={update}
                            levels={performanceLevels}
                            errors={errors}
                        />
                    )}

                    <FormField
                        label={t('Review remarks')}
                        htmlFor="review_remarks"
                        required={remarksRequired}
                        error={errors.review_remarks}
                    >
                        <Textarea
                            id="review_remarks"
                            name="review_remarks"
                            rows={4}
                            required={remarksRequired}
                            defaultValue={update.review_remarks ?? ''}
                        />
                    </FormField>

                    <Button
                        type="submit"
                        disabled={processing}
                        className="w-full"
                    >
                        {t('Save review')}
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                        <Link href={index.url()}>{t('Back')}</Link>
                    </Button>
                </>
            )}
        </Form>
    );
}
