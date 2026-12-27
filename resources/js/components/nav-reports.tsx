import { Link, usePage } from '@inertiajs/react';
import { BarChart2, LayoutList } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Fragment } from 'react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { REPORT_GROUPS } from '@/components/reports/report-groups';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/hooks/use-translation';
import type { Auth } from '@/types';

/** The reports in the groups of the reports page. */
export function NavReports() {
    const { t } = useTranslation();
    const { auth } = usePage().props as { auth?: Partial<Auth> };

    if (!auth?.permissions?.includes('reports.view')) {
        return null;
    }

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel className="flex w-full items-center gap-2">
                <BarChart2 className="size-4 shrink-0" />
                <span>{t('Reports')}</span>
            </SidebarGroupLabel>
            <SidebarMenu>
                <ReportLink
                    href={ReportController.index.url()}
                    title={t('All reports')}
                    icon={LayoutList}
                />
            </SidebarMenu>
            {REPORT_GROUPS.map((group) => (
                <Fragment key={group.title}>
                    <p className="px-2 pt-3 pb-1 text-xs text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden">
                        {t(group.title)}
                    </p>
                    <SidebarMenu aria-label={t(group.title)}>
                        {group.reports.map(({ key, name, icon }) => (
                            <ReportLink
                                key={key}
                                href={ReportController.show.url(key)}
                                title={t(name)}
                                icon={icon}
                            />
                        ))}
                    </SidebarMenu>
                </Fragment>
            ))}
        </SidebarGroup>
    );
}

function ReportLink({
    href,
    title,
    icon: Icon,
}: {
    href: string;
    title: string;
    icon: LucideIcon;
}) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                asChild
                isActive={isCurrentUrl(href)}
                tooltip={title}
            >
                <Link href={href} prefetch>
                    <Icon />
                    <span>{title}</span>
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}
