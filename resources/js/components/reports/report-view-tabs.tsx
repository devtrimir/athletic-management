import { ChartColumn, Table2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';

/**
 * The table of a report and its graph, each in a tab of its own. Keep it
 * outside anything that loads, or a new filter leads back to the table.
 */
export function ReportViewTabs({
    graph,
    children,
}: {
    graph: ReactNode;
    /** The table. */
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <Tabs defaultValue="data" className="flex h-full flex-col gap-3">
            <TabsList className="shrink-0">
                <TabsTrigger value="data" className="py-2">
                    <Table2 className="size-4" />
                    {t('Data')}
                </TabsTrigger>
                <TabsTrigger value="graph" className="py-2">
                    <ChartColumn className="size-4" />
                    {t('Graph')}
                </TabsTrigger>
            </TabsList>
            <TabsContent
                value="data"
                className="mt-0 min-h-0 flex-1 overflow-hidden"
            >
                {children}
            </TabsContent>
            <TabsContent
                value="graph"
                className="mt-0 min-h-0 flex-1 overflow-y-auto"
            >
                {graph}
            </TabsContent>
        </Tabs>
    );
}
