import { useState } from 'react';

/** Which parts of a record are printed. */
export function usePrintSections<Key extends string>(initial: Key[]) {
    const [selected, setSelected] = useState(initial);

    function toggle(section: Key): void {
        setSelected((current) =>
            current.includes(section)
                ? current.filter((item) => item !== section)
                : [...current, section],
        );
    }

    return {
        isSelected: (section: Key) => selected.includes(section),
        toggle,
    };
}

export type PrintSections<Key extends string> = ReturnType<
    typeof usePrintSections<Key>
>;
