import type { EventMedals, EventRow } from '../types';

export const NO_MEDALS: EventMedals = {
    gold: 0,
    silver: 0,
    bronze: 0,
    merit: 0,
};

export type SportGroup = {
    key: string;
    sportName: string | undefined;
    /** S.No. runs on from one sport to the next. */
    firstSerial: number;
    events: EventRow[];
};

export function medalTotal(medals: EventMedals): number {
    return medals.gold + medals.silver + medals.bronze + medals.merit;
}

export function sumMedals(events: EventRow[]): EventMedals {
    const sum = { ...NO_MEDALS };

    for (const { medals_by_type: medals } of events) {
        sum.gold += medals.gold;
        sum.silver += medals.silver;
        sum.bronze += medals.bronze;
        sum.merit += medals.merit;
    }

    return sum;
}

/** Sports stay in the order in which their first event comes. */
export function groupEventsBySport(events: EventRow[]): SportGroup[] {
    const eventsBySport = new Map<string, EventRow[]>();

    for (const event of events) {
        const key = String(event.sport?.id ?? 'unknown');

        eventsBySport.set(key, [...(eventsBySport.get(key) ?? []), event]);
    }

    let firstSerial = 1;

    return [...eventsBySport].map(([key, sportEvents]) => {
        const group = {
            key,
            sportName: sportEvents[0].sport?.name,
            firstSerial,
            events: sportEvents,
        };

        firstSerial += sportEvents.length;

        return group;
    });
}
