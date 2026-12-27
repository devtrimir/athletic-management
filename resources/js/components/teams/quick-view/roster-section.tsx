import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

type Column<Person> = {
    heading: string;
    className: string;
    value: (person: Person) => string;
};

/** Numbered table of the team's players or coaches. Shows nothing when there are none. */
export function RosterSection<Person>({
    title,
    people,
    columns,
}: {
    title: string;
    people: Person[];
    columns: Column<Person>[];
}) {
    if (people.length === 0) {
        return null;
    }

    return (
        <QuickViewSection title={`${title} (${people.length})`}>
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        {columns.map(({ heading }) => (
                            <TableHead key={heading}>{heading}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {people.map((person, index) => (
                        <TableRow key={index}>
                            <SerialCell number={index + 1} />
                            {columns.map(({ heading, className, value }) => (
                                <TableCell key={heading} className={className}>
                                    {value(person)}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </QuickViewSection>
    );
}
