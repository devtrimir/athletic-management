import { useState } from 'react';
import { MemberPicker } from '@/components/member-picker';
import { useTranslation } from '@/hooks/use-translation';
import type { AddMember } from './use-add-member';

/** Finds athletes who are not in the list, such as those in another team. */
export function ManualSearch({ addMember }: { addMember: AddMember }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    return (
        <div className="pt-0.5">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline"
            >
                {open
                    ? t('Hide other athletes search')
                    : t('+ Search other athletes outside this list')}
            </button>
            {open && (
                <div className="mt-2 grid gap-2">
                    <MemberPicker
                        id="dlg-add-member"
                        value={null}
                        onChange={(athlete) => {
                            if (athlete) {
                                addMember.add(athlete);
                            }
                        }}
                        placeholder={t('Search athlete by name or PNO…')}
                        extraFilters={addMember.manualFilters}
                    />
                </div>
            )}
        </div>
    );
}
