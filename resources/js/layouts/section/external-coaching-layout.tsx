import type { PropsWithChildren } from 'react';
import { SideMenuGroup } from '@/components/side-menu-group';
import { useExternalCoachingMenu } from '@/hooks/use-external-coaching-menu';
import { useTranslation } from '@/hooks/use-translation';
import { SectionLayout } from '@/layouts/section/section-layout';

export default function ExternalCoachingLayout({
    children,
}: PropsWithChildren) {
    const { t } = useTranslation();
    const title = t('External coaching');
    const items = useExternalCoachingMenu();

    return (
        <SectionLayout
            title={title}
            menu={<SideMenuGroup title={title} items={items} />}
        >
            {children}
        </SectionLayout>
    );
}
