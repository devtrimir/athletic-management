import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { SectionBackButton } from '@/components/section-back-button';
import { Button } from '@/components/ui/button';
import { SECTION_BACK_URL_KEY } from '@/hooks/use-page-section';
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

    return (
        <div className="flex flex-1 flex-col gap-4 lg:flex-row">
            <aside className="shrink-0 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100svh-3rem)] lg:w-44 lg:flex-col lg:self-start print:hidden">
                <div className="flex gap-2 lg:mb-3">
                    <SectionBackButton storageKey={SECTION_BACK_URL_KEY} />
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
                </div>
                <nav
                    className={cn(
                        'flex flex-col gap-0.5 max-lg:mt-3 lg:min-h-0 lg:overflow-y-auto',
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
