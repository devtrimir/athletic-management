import { Grid2X2, LayoutList, Square } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { MediaViewMode } from './types';

export function ViewModeToggle({
    mode,
    onChange,
}: {
    mode: MediaViewMode;
    onChange: (mode: MediaViewMode) => void;
}) {
    const { t } = useTranslation();
    const modes: { key: MediaViewMode; icon: ReactNode; label: string }[] = [
        { key: 'grid', icon: <Grid2X2 className="size-4" />, label: t('Grid') },
        {
            key: 'list',
            icon: <LayoutList className="size-4" />,
            label: t('List'),
        },
        {
            key: 'large',
            icon: <Square className="size-4" />,
            label: t('Large'),
        },
    ];

    return (
        <div className="flex items-center divide-x overflow-hidden rounded-md border">
            {modes.map(({ key, icon, label }) => (
                <button
                    key={key}
                    type="button"
                    title={label}
                    onClick={() => onChange(key)}
                    className={`flex items-center justify-center px-3 py-1.5 transition-colors ${mode === key ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}
                >
                    {icon}
                    <span className="sr-only">{label}</span>
                </button>
            ))}
        </div>
    );
}
