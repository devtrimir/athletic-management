import { Link } from '@inertiajs/react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

/** Status tabs shown at the start of a listing's filter bar. */
export function ListingTabs({
    value,
    tabs,
    preserveState = true,
    preserveScroll = false,
}: {
    value: string;
    tabs: { value: string; label: string; href: string; count?: number }[];
    /** Pass false when the page keeps its active tab in its own state. */
    preserveState?: boolean;
    /** For tabs further down on a page. */
    preserveScroll?: boolean;
}) {
    return (
        <Tabs value={value} className="max-w-full">
            <TabsList className="h-9 w-auto [scrollbar-width:none] gap-1 rounded-lg border-none bg-muted/60 p-1 md:flex-nowrap md:overflow-x-auto">
                {tabs.map((tab) => (
                    <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        asChild
                        className="group h-7 rounded-md border-b-0 px-4 text-xs font-semibold text-muted-foreground transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
                    >
                        <Link
                            href={tab.href}
                            preserveState={preserveState}
                            preserveScroll={preserveScroll}
                            replace
                        >
                            {tab.label}
                            {tab.count !== undefined && (
                                <span className="rounded-full bg-background px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground group-data-[state=active]:bg-primary-foreground/20 group-data-[state=active]:text-primary-foreground">
                                    {tab.count}
                                </span>
                            )}
                        </Link>
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
