import { Head } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import GameLevelController from '@/actions/App/Http/Controllers/Settings/GameLevelController';
import Heading from '@/components/heading';
import { EditorDialog } from '@/components/settings/game-levels/editor-dialog';
import { LevelCard } from '@/components/settings/game-levels/level-card';
import type {
    EditorTarget,
    GameLevel,
} from '@/components/settings/game-levels/types';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export default function Index({ levels }: { levels: GameLevel[] }) {
    const { t } = useTranslation();
    const [editing, setEditing] = useState<EditorTarget | null>(null);

    return (
        <>
            <Head title={t('Game levels & competitions')} />

            <h1 className="sr-only">{t('Game levels & competitions')}</h1>

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Game levels & competitions')}
                        description={t(
                            'Group competitions into levels. Points for each level are set in the points versions.',
                        )}
                    />
                    <Button
                        size="sm"
                        onClick={() =>
                            setEditing({ kind: 'level', level: null })
                        }
                    >
                        <Plus className="mr-1.5 h-4 w-4" />
                        {t('New game level')}
                    </Button>
                </div>

                {levels.length === 0 && (
                    <div className="rounded-xl border py-12 text-center text-muted-foreground">
                        {t('No game levels yet.')}
                    </div>
                )}

                {levels.map((level) => (
                    <LevelCard
                        key={level.id}
                        level={level}
                        onEdit={setEditing}
                    />
                ))}
            </div>

            {editing && (
                <EditorDialog
                    target={editing}
                    levels={levels}
                    onClose={() => setEditing(null)}
                />
            )}
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Game levels & competitions',
            href: GameLevelController.index.url(),
        },
    ],
};
