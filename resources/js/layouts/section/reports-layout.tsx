import { LayoutList } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { REPORT_GROUPS } from '@/components/reports/report-groups';
import { SideMenuGroup } from '@/components/side-menu-group';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/hooks/use-translation';
import { SectionLayout } from '@/layouts/section/section-layout';
import type { NavItem } from '@/types';

/** The side menu of the reports, in the groups of the reports page. */
export default function ReportsLayout({ children }: PropsWithChildren) {
    const { t } = useTranslation();
    const { isCurrentUrl } = useCurrentUrl();

    // Some report addresses start with the address of another report, so only an exact match is active.
    function menuItem(
        title: string,
        href: string,
        icon: NavItem['icon'],
    ): NavItem {
        return { title: t(title), href, icon, isActive: isCurrentUrl(href) };
    }

    return (
        <SectionLayout
            title={t('Reports')}
            menu={
                <>
                    <SideMenuGroup
                        title={t('Reports')}
                        items={[
                            menuItem(
                                'All reports',
                                ReportController.index.url(),
                                LayoutList,
                            ),
                        ]}
                    />
                    {REPORT_GROUPS.map((group) => (
                        <SideMenuGroup
                            key={group.title}
                            title={t(group.title)}
                            items={group.reports.map(({ key, name, icon }) =>
                                menuItem(
                                    name,
                                    ReportController.show.url(key),
                                    icon,
                                ),
                            )}
                        />
                    ))}
                </>
            }
        >
            {children}
        </SectionLayout>
    );
}
