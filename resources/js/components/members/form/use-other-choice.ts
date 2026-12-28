import { useState } from 'react';
import type { RankOption } from '@/lib/ranks';
import { OTHER_VALUE } from './options';

/**
 * A list choice with an "Other" entry. The typed text is kept while another
 * entry is chosen, so it is still there when the user goes back to "Other".
 */
export function useOtherChoice(initialSelection: string, initialText: string) {
    const [selection, setSelection] = useState(initialSelection);
    const [otherText, setOtherText] = useState(initialText);

    return {
        selection,
        setSelection,
        otherText,
        setOtherText,
        isOther: selection === OTHER_VALUE,
    };
}

export type OtherChoice = ReturnType<typeof useOtherChoice>;

/** A home district is picked by its id, or typed when it is outside the state. */
export function useHomeDistrictChoice(
    savedDistrictId: string,
    savedOtherDistrict: string,
) {
    return useOtherChoice(
        savedOtherDistrict ? OTHER_VALUE : savedDistrictId,
        savedOtherDistrict,
    );
}

/** Ranks are stored as text, so a saved value that matches no rank is "Other". */
export function useRankChoice(savedRank: string, ranks: RankOption[]) {
    const match = ranks.find(
        ({ code, name, short_name: shortName }) =>
            savedRank !== '' && [code, name, shortName].includes(savedRank),
    );
    const isOther = savedRank !== '' && !match;

    return useOtherChoice(
        isOther ? OTHER_VALUE : (match?.code ?? ''),
        isOther ? savedRank : '',
    );
}
