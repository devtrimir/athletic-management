import * as MemberController from '@/actions/App/Http/Controllers/MemberController';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { LoadError } from '@/components/shared/load-error';
import { ProfileLink } from '@/components/shared/profile-link';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useFetchedData } from '@/hooks/use-fetched-data';
import { useTranslation } from '@/hooks/use-translation';

type CountedAthlete = {
    id: number;
    pno: string | null;
    full_name: string;
    rank: string | null;
    posting: string | null;
};

/** The athletes behind one number of the Strength Report. */
export function AthletesDialog({
    title,
    url,
    open,
    onOpenChange,
}: {
    title: string;
    url: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { data, error, loading } = useFetchedData<{
        athletes: CountedAthlete[];
    }>(url, open);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>

                {error && <LoadError />}
                {loading && <Skeleton className="h-40 w-full" />}
                {!loading && data && <AthletesTable athletes={data.athletes} />}
            </DialogContent>
        </Dialog>
    );
}

function AthletesTable({ athletes }: { athletes: CountedAthlete[] }) {
    const { t } = useTranslation();

    return (
        <div className="overflow-hidden rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        <TableHead>{t('PNO')}</TableHead>
                        <TableHead>{t('Name')}</TableHead>
                        <TableHead>{t('Rank')}</TableHead>
                        <TableHead>{t('Posting')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {athletes.map((athlete, index) => (
                        <TableRow key={athlete.id}>
                            <SerialCell number={index + 1} />
                            <TableCell>{athlete.pno ?? '-'}</TableCell>
                            <TableCell>
                                <ProfileLink
                                    href={MemberController.show.url(athlete.id)}
                                >
                                    {athlete.full_name}
                                </ProfileLink>
                            </TableCell>
                            <TableCell>{athlete.rank ?? '-'}</TableCell>
                            <TableCell>{athlete.posting ?? '-'}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
