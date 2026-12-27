import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { FilterPill } from './filter-pill';

/**
 * Pill with a free-text input inside. Applies automatically ~400ms after the
 * user stops typing (and immediately on Enter or when focus leaves the box).
 */
export function TextFilterPill({
    label,
    value,
    placeholder,
    onApply,
}: {
    label: string;
    value: string;
    placeholder: string;
    onApply: (value: string) => void;
}) {
    const [draft, setDraft] = useState(value);

    useEffect(() => {
        // Keep the box in sync when the filter is changed or cleared elsewhere.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDraft(value);
    }, [value]);

    useEffect(() => {
        if (draft.trim() === value) {
            return;
        }

        const timer = setTimeout(() => onApply(draft.trim()), 400);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [draft]);

    return (
        <FilterPill
            label={label}
            activeLabel={value || undefined}
            onClear={() => {
                setDraft('');
                onApply('');
            }}
        >
            <div className="p-3">
                <Input
                    autoFocus
                    value={draft}
                    placeholder={placeholder}
                    className="h-8 w-52 text-sm"
                    onChange={(event) => setDraft(event.target.value)}
                    onBlur={() =>
                        draft.trim() !== value && onApply(draft.trim())
                    }
                    onKeyDown={(event) =>
                        event.key === 'Enter' && onApply(draft.trim())
                    }
                />
            </div>
        </FilterPill>
    );
}
