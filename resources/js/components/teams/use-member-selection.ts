import { useState } from 'react';
import type { MemberOption } from '@/components/member-picker';

/** Athletes chosen in a dialog. The form receives their ids on every change. */
export function useMemberSelection(onChange: (memberIds: string[]) => void) {
    const [selected, setSelected] = useState<MemberOption[]>([]);

    const isSelected = (athlete: MemberOption) =>
        selected.some(({ id }) => id === athlete.id);

    function select(next: MemberOption[]) {
        setSelected(next);
        onChange(next.map(({ id }) => String(id)));
    }

    function add(athlete: MemberOption) {
        if (!isSelected(athlete)) {
            select([...selected, athlete]);
        }
    }

    function remove(athlete: MemberOption) {
        select(selected.filter(({ id }) => id !== athlete.id));
    }

    return { selected, isSelected, select, add, remove };
}
