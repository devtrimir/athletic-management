import { AlertCircle, LocateFixed } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { ProofBox } from './proof-box';
import { isSecurePage, securePageUrl } from './secure-context';
import type { CurrentLocation } from './use-current-location';

export function LocationField({
    currentLocation,
    required,
    errors,
}: {
    currentLocation: CurrentLocation;
    required: boolean;
    errors: Record<string, string>;
}) {
    const { t } = useTranslation();
    const { location, status, isLocating, locate } = currentLocation;

    return (
        <ProofBox>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <Label>{t('Training location')}</Label>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {required
                            ? t(
                                  'Use this phone location for accurate attendance verification.',
                              )
                            : t(
                                  'Location is optional for this attendance status.',
                              )}
                    </p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    onClick={locate}
                    disabled={isLocating || !required}
                    className="w-full max-w-full min-w-0 whitespace-normal sm:w-auto"
                >
                    <LocateFixed className="size-4" />
                    {isLocating ? t('Locating...') : t('Use current location')}
                </Button>
            </div>

            {!isSecurePage() && <InsecurePageWarning />}

            <input
                type="hidden"
                name="submitted_latitude"
                value={location?.latitude ?? ''}
            />
            <input
                type="hidden"
                name="submitted_longitude"
                value={location?.longitude ?? ''}
            />
            <input
                type="hidden"
                name="submitted_gps_accuracy"
                value={location?.accuracy ?? ''}
            />

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <CapturedValue
                    label={t('Latitude')}
                    value={location?.latitude}
                />
                <CapturedValue
                    label={t('Longitude')}
                    value={location?.longitude}
                />
                <CapturedValue
                    label={t('Accuracy')}
                    value={location && `${location.accuracy} ${t('m')}`}
                />
            </div>

            {status && (
                <p className="text-xs text-muted-foreground">{status}</p>
            )}
            <InputError message={errors.submitted_latitude} />
            <InputError message={errors.submitted_longitude} />
            <InputError message={errors.submitted_gps_accuracy} />
        </ProofBox>
    );
}

function CapturedValue({
    label,
    value,
}: {
    label: string;
    value: string | null | undefined;
}) {
    const { t } = useTranslation();

    return (
        <div className="rounded-md border bg-card px-3 py-2">
            <div className="text-[11px] font-medium text-muted-foreground">
                {label}
            </div>
            <div className="mt-1 truncate text-sm font-medium tabular-nums">
                {value ?? t('Not captured')}
            </div>
        </div>
    );
}

function InsecurePageWarning() {
    const { t } = useTranslation();
    const secureUrl = securePageUrl();

    return (
        <div className="flex flex-col gap-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
            <div className="flex min-w-0 gap-2 text-sm">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 break-words">
                    {t('GPS capture requires HTTPS on mobile browsers.')}
                </span>
            </div>
            {secureUrl && (
                <Button
                    asChild
                    type="button"
                    variant="outline"
                    className="w-full max-w-full min-w-0 bg-background whitespace-normal sm:w-auto"
                >
                    <a href={secureUrl}>{t('Open HTTPS')}</a>
                </Button>
            )}
        </div>
    );
}
