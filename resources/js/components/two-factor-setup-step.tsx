import { Check, Copy } from 'lucide-react';
import AlertError from '@/components/alert-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useAppearance } from '@/hooks/use-appearance';
import { useClipboard } from '@/hooks/use-clipboard';
import { useTranslation } from '@/hooks/use-translation';

/** First step of the two-factor setup: the QR code and the key to type instead. */
export function TwoFactorSetupStep({
    qrCodeSvg,
    manualSetupKey,
    buttonText,
    onNextStep,
    errors,
}: {
    qrCodeSvg: string | null;
    manualSetupKey: string | null;
    buttonText: string;
    onNextStep: () => void;
    errors: string[];
}) {
    const { t } = useTranslation();

    if (errors.length > 0) {
        return <AlertError errors={errors} />;
    }

    return (
        <>
            <div className="mx-auto flex max-w-md overflow-hidden">
                <div className="mx-auto aspect-square w-64 rounded-lg border border-border">
                    <div className="z-10 flex h-full w-full items-center justify-center p-5">
                        {qrCodeSvg ? <QrCode svg={qrCodeSvg} /> : <Spinner />}
                    </div>
                </div>
            </div>

            <div className="flex w-full space-x-5">
                <Button className="w-full" onClick={onNextStep}>
                    {buttonText}
                </Button>
            </div>

            <div className="relative flex w-full items-center justify-center">
                <div className="absolute inset-0 top-1/2 h-px w-full bg-border" />
                <span className="relative bg-card px-2 py-1">
                    {t('or, enter the code manually')}
                </span>
            </div>

            <div className="flex w-full space-x-2">
                <div className="flex w-full items-stretch overflow-hidden rounded-xl border border-border">
                    {manualSetupKey ? (
                        <SetupKey value={manualSetupKey} />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-muted p-3">
                            <Spinner />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

/** The SVG comes from our own server (Fortify), so it is safe to insert as HTML. */
function QrCode({ svg }: { svg: string }) {
    const { resolvedAppearance } = useAppearance();

    return (
        <div
            className="aspect-square w-full rounded-lg bg-white p-2 [&_svg]:size-full"
            dangerouslySetInnerHTML={{ __html: svg }}
            style={{
                filter:
                    resolvedAppearance === 'dark'
                        ? 'invert(1) brightness(1.5)'
                        : undefined,
            }}
        />
    );
}

function SetupKey({ value }: { value: string }) {
    const { t } = useTranslation();
    const [copiedText, copy] = useClipboard();
    const isCopied = copiedText === value;
    const CopyIcon = isCopied ? Check : Copy;

    return (
        <>
            <input
                type="text"
                readOnly
                value={value}
                aria-label={t('Setup key')}
                className="h-full w-full bg-background p-3 text-foreground outline-none"
            />
            <button
                type="button"
                aria-label={isCopied ? t('Copied') : t('Copy setup key')}
                onClick={() => copy(value)}
                className="border-l border-border px-3 hover:bg-muted"
            >
                <CopyIcon className="w-4" />
            </button>
        </>
    );
}
