import type { ReactNode } from 'react';

/**
 * Lays out form fields in up to four columns, depending on the space the form
 * has rather than on the screen. Give a FormField `wide` when it needs two.
 */
export function FormGrid({ children }: { children: ReactNode }) {
    return (
        <div className="@container">
            <div className="grid grid-cols-1 gap-5 @lg:grid-cols-2 @4xl:grid-cols-4">
                {children}
            </div>
        </div>
    );
}
