import { Head, setLayoutProps } from '@inertiajs/react';
import SportSessionController from '@/actions/App/Http/Controllers/Settings/SportSessionController';
import Heading from '@/components/heading';
import { SessionForm } from '@/components/settings/sessions/session-form';
import type { SportSession } from '@/components/settings/sessions/session-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ session }: { session: SportSession }) {
    const { t } = useTranslation();
    const title = t('Edit :name').replace(':name', session.name);

    setLayoutProps({
        breadcrumbs: [
            {
                title: 'Sport sessions',
                href: SportSessionController.index.url(),
            },
            {
                title: session.name,
                href: SportSessionController.edit.url(session.id),
            },
        ],
    });

    return (
        <>
            <Head title={title} />
            <h1 className="sr-only">{title}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={title}
                    description={t('Update sport session details')}
                />
                <SessionForm session={session} />
            </FormPage>
        </>
    );
}
