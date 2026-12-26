import { Link } from '@inertiajs/react';
import { List } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    assignments,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachController';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';

/** Tabs of an external coach. Each tab is a page of its own. */
export function CoachTabs({
    coachId,
    current,
    children,
}: {
    coachId: number;
    current: 'details' | 'assignments';
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <Tabs defaultValue={current}>
            <TabsList className="w-fit">
                <TabsTrigger value="details" asChild>
                    <Link href={show.url(coachId)}>{t('Details')}</Link>
                </TabsTrigger>
                <TabsTrigger value="assignments" asChild>
                    <Link href={assignments.url(coachId)}>
                        <List className="mr-2 size-4" />
                        {t('Assignments')}
                    </Link>
                </TabsTrigger>
            </TabsList>

            <TabsContent value={current} className="space-y-4">
                {children}
            </TabsContent>
        </Tabs>
    );
}
