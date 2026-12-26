import type { RankOption } from '@/lib/ranks';
import type { Incharge } from '../show/types';

export type EditableIncharge = Omit<Incharge, 'photo_path'>;

export type InchargeCreateProps = { ranks: RankOption[] };

export type InchargeEditProps = {
    incharge: EditableIncharge;
    ranks: RankOption[];
};
