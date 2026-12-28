import type { RankOption } from '@/lib/ranks';
import type { Incharge } from '../show/types';

type NamedOption = { id: number; name: string };

/** Master lists offered by the in-charge form. */
export type InchargeFormOptions = {
    ranks: RankOption[];
    districts: NamedOption[];
    units: NamedOption[];
};

export type InchargeCreateProps = InchargeFormOptions;

export type InchargeEditProps = InchargeFormOptions & { incharge: Incharge };
