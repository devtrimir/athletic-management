import { Head, setLayoutProps } from '@inertiajs/react';
import Heading from '@/components/heading';
import { ProfileTabsForm } from '@/components/settings/profile-tabs/profile-tabs-form';
import type { ModuleTabs } from '@/components/settings/profile-tabs/profile-tabs-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ modules }: { modules: ModuleTabs }) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [{ title: t('Profile tabs') }],
    });

    return (
        <>
            <Head title={t('Profile tabs')} />
            <h1 className="sr-only">{t('Profile tabs')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Profile tabs')}
                    description={t(
                        'Choose which tabs are shown on the pages of athletes, coaches, team prabharis, external coaches and teams.',
                    )}
                />
                <ProfileTabsForm modules={modules} />
            </FormPage>
        </>
    );
}
