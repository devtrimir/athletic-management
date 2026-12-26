import type { ReactNode } from 'react';

/**
 * Centers a page form and fills the height of the screen, so that a
 * FormActionBar placed last stays at the bottom even when the form is short.
 */
export function FormPage({ children }: { children: ReactNode }) {
    return (
        // The scroll margin keeps a field reached with Tab from hiding behind the bar.
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 [&_:is(input,textarea,button)]:scroll-mb-28">
            {children}
        </div>
    );
}
