import { PanelLeftCloseIcon, PanelLeftOpenIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { SectionBackButton } from '@/components/section-back-button';
import { Button } from '@/components/ui/button';
import { useSectionMenuRail } from '@/hooks/use-section-menu-rail';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** The buttons above the side menu of a section: back, and shrink to icons or expand. */
export function SectionMenuHeader({
    title,
    backStorageKey,
    children,
}: {
    /** Name of the section, to tell its button from the one of the main sidebar. */
    title: string;
    backStorageKey: string;
    /** More buttons, beside the back button. */
    children?: ReactNode;
}) {
    const { t } = useTranslation();
    const { isRail, toggleRail } = useSectionMenuRail();
    const label = `${title}: ${t(isRail ? 'Expand menu' : 'Shrink menu')}`;

    return (
        <div
            className={cn(
                'flex shrink-0 items-center gap-2',
                isRail && 'lg:flex-col',
            )}
        >
            <SectionBackButton storageKey={backStorageKey} />
            {children}
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn('size-8 max-lg:hidden', !isRail && 'ml-auto')}
                title={label}
                aria-label={label}
                onClick={toggleRail}
                data-test="section-menu-rail"
            >
                {isRail ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
            </Button>
        </div>
    );
}
