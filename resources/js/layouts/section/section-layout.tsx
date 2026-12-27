import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { SectionMenuHeader } from '@/components/section-menu-header';
import { Button } from '@/components/ui/button';
import { SECTION_BACK_URL_KEY } from '@/hooks/use-page-section';
import { useSectionMenuRail } from '@/hooks/use-section-menu-rail';
import { cn } from '@/lib/utils';

/**
 * Puts the side menu of a section beside its pages. On small screens the menu
 * is closed behind a button, so that the page itself stays in view.
 */
export function SectionLayout({
    title,
    menu,
    children,
}: {
    title: string;
    /** The `SideMenuGroup`s of the section. */
    menu: ReactNode;
    children: ReactNode;
}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { isRail } = useSectionMenuRail();

    return (
        <div className="flex flex-1 flex-col gap-4 lg:flex-row">
            <aside
                className={cn(
                    'shrink-0 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100svh-3rem)] lg:flex-col lg:self-start print:hidden',
                    isRail ? 'lg:w-9' : 'lg:w-44',
                )}
            >
                <SectionMenuHeader
                    title={title}
                    backStorageKey={SECTION_BACK_URL_KEY}
                >
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="lg:hidden"
                        aria-expanded={isMenuOpen}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {title}
                        <ChevronDown
                            className={cn(isMenuOpen && 'rotate-180')}
                        />
                    </Button>
                </SectionMenuHeader>
                <nav
                    className={cn(
                        'relative mt-3 flex flex-col gap-0.5 lg:min-h-0 lg:overflow-y-auto',
                        isRail && 'lg:[scrollbar-width:none]',
                        !isMenuOpen && 'max-lg:hidden',
                    )}
                    aria-label={title}
                    onClick={() => setIsMenuOpen(false)}
                >
                    {menu}
                </nav>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>
    );
}
