import type { GlobalEvent } from '@inertiajs/core';
import { router } from '@inertiajs/react';
import { toast } from '@/lib/toast';

const MESSAGES: Record<number, string> = {
    403: 'You do not have permission to do this.',
    404: 'This record was not found. It may have been deleted.',
    413: 'The file is too large to upload. Choose a smaller file.',
    419: 'This page was open for too long. Refresh it and try again.',
    429: 'Too many attempts. Please wait a minute and try again.',
    503: 'The website is being updated. Please try again in a few minutes.',
};

/** Long enough for a form to show the errors it received. */
const RENDER_DELAY_MS = 150;

/** The first validation message that no form shows, such as for a photo without a form. */
function firstHiddenMessage(
    errors: Record<string, string>,
): string | undefined {
    const visibleText = document.body.innerText;

    return Object.values(errors).find(
        (message) => !visibleText.includes(message),
    );
}

/**
 * Shows a short message when a request fails, in place of the server's error page.
 * The page stays as it is, so nothing typed into a form is lost.
 */
export function registerRequestErrorToasts(): void {
    // The toasts are outside the page, where useTranslation cannot be used.
    let translations: Record<string, string> = {};

    function showError(message: string): void {
        // One id, so that several failed requests show one message.
        toast.error(translations[message] ?? message, { id: 'request-error' });
    }

    function rememberTranslations(event: GlobalEvent<'navigate' | 'success'>) {
        translations = event.detail.page.props.translations;
    }

    router.on('navigate', rememberTranslations);
    // A change of language stays on the same page, which is no 'navigate'.
    router.on('success', rememberTranslations);

    router.on('error', (event) => {
        window.setTimeout(() => {
            const message = firstHiddenMessage(event.detail.errors);

            if (message) {
                showError(message);
            }
        }, RENDER_DELAY_MS);
    });

    router.on('httpException', (event) => {
        event.preventDefault();
        showError(
            MESSAGES[event.detail.response.status] ??
                'Something went wrong on the server. Please try again.',
        );
    });

    router.on('networkError', (event) => {
        event.preventDefault();
        console.error(event.detail.error);
        showError(
            'The server could not be reached. Check your internet connection and try again.',
        );
    });
}
