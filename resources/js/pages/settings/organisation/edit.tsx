import { Head, setLayoutProps } from '@inertiajs/react';
import Heading from '@/components/heading';
import { OrganisationForm } from '@/components/settings/organisation/organisation-form';
import type { OrganisationNames } from '@/components/settings/organisation/organisation-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({
    names,
    fallback,
}: {
    names: OrganisationNames;
    fallback: string;
}) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [{ title: t('Organisation') }],
    });

    return (
        <>
            <Head title={t('Organisation')} />
            <h1 className="sr-only">{t('Organisation')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Organisation')}
                    description={t(
                        'The name shown on letterheads, prints, exports and the login page.',
                    )}
                />
                <OrganisationForm names={names} fallback={fallback} />
            </FormPage>
        </>
    );
}
