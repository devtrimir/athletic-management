import { Head, setLayoutProps } from '@inertiajs/react';
import RankController from '@/actions/App/Http/Controllers/Settings/RankController';
import Heading from '@/components/heading';
import { RankForm } from '@/components/settings/ranks/rank-form';
import type { Rank } from '@/components/settings/ranks/rank-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ rank }: { rank: Rank }) {
    const { t } = useTranslation();
    const title = t('Edit :name').replace(':name', rank.name);

    setLayoutProps({
        breadcrumbs: [
            { title: 'Ranks', href: RankController.index.url() },
            { title: rank.name, href: RankController.edit.url(rank.id) },
        ],
    });

    return (
        <>
            <Head title={t('Edit rank')} />
            <h1 className="sr-only">{t('Edit rank')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={title}
                    description={t('Update rank reference details')}
                />
                <RankForm rank={rank} />
            </FormPage>
        </>
    );
}
