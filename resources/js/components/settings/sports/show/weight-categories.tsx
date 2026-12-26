import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { ActiveBadge } from '@/components/settings/settings-listing';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { weightRangeLabel } from './labels';
import type { WeightCategory } from './types';

export function WeightCategories({
    categories,
}: {
    categories: WeightCategory[];
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <h2 className="text-base font-semibold">
                {t('Weight categories')}
            </h2>
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <SerialHead />
                            <TableHead>{t('Name')}</TableHead>
                            <TableHead>{t('Code')}</TableHead>
                            <TableHead>{t('Gender')}</TableHead>
                            <TableHead>{t('Weight')}</TableHead>
                            <TableHead>{t('Status')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories.map((category, index) => (
                            <TableRow key={category.id}>
                                <SerialCell number={index + 1} />
                                <TableCell className="font-medium">
                                    {category.name}
                                </TableCell>
                                <TableCell className="font-mono">
                                    {category.code}
                                </TableCell>
                                <TableCell>
                                    {category.gender_category || '—'}
                                </TableCell>
                                <TableCell>
                                    {weightRangeLabel(category, t)}
                                </TableCell>
                                <TableCell>
                                    <ActiveBadge active={category.is_active} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}
