import type { PrintColumn } from '@/components/print/columns-print';
import { joinNames } from '../join-names';
import type { PrintedCoach } from './types';

export const PRINT_COLUMNS: PrintColumn<PrintedCoach>[] = [
    {
        key: 'photo',
        optional: true,
        weight: 0.7,
        label: 'Photo',
        cell: (coach) =>
            coach.photo_path ? (
                <img
                    src={`/storage/${coach.photo_path}`}
                    alt=""
                    style={{
                        width: 34,
                        height: 34,
                        objectFit: 'cover',
                        borderRadius: '50%',
                    }}
                />
            ) : (
                '-'
            ),
    },
    {
        key: 'name',
        weight: 2,
        label: 'Coach',
        cell: (coach) => <strong>{coach.name}</strong>,
    },
    {
        key: 'email',
        weight: 2.6,
        breakAny: true,
        label: 'Email',
        cell: (coach) => coach.email,
    },
    {
        key: 'phone',
        weight: 1.3,
        label: 'Phone',
        cell: (coach) => coach.phone ?? '-',
    },
    {
        key: 'city',
        weight: 1.3,
        label: 'City',
        optional: true,
        cell: (coach) => coach.city ?? '-',
    },
    {
        key: 'sports',
        weight: 1.8,
        label: 'Sports',
        cell: (coach) => joinNames(coach.sports),
    },
    {
        key: 'venues',
        weight: 2.2,
        label: 'Training venues',
        cell: (coach) => joinNames(coach.training_venues),
    },
    {
        key: 'experience',
        weight: 1.2,
        label: 'Experience',
        cell: (coach) => coach.experience_years ?? '-',
    },
    {
        key: 'players',
        weight: 1.2,
        label: 'Active players',
        cell: (coach) => coach.active_coached_players_count,
    },
    {
        key: 'status',
        weight: 1.1,
        label: 'Status',
        cell: (coach, t) => t(coach.status),
    },
];
