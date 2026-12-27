import { Download } from 'lucide-react';
import MemberImportController from '@/actions/App/Http/Controllers/MemberImportController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export type TemplateType = 'standard' | 'extended';

function TemplateOption({
    title,
    description,
    selected,
    onSelect,
}: {
    title: string;
    description: string;
    selected: boolean;
    onSelect: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onSelect}
            className={`flex flex-col items-start rounded-md border p-2.5 text-left transition-colors ${
                selected
                    ? 'border-primary bg-primary/5 shadow-xs'
                    : 'border-border bg-background hover:bg-muted/50'
            }`}
        >
            <div className="flex items-center gap-1.5 text-sm font-medium">
                <span
                    className={`size-2 rounded-full ${selected ? 'bg-primary' : 'bg-muted-foreground/40'}`}
                />
                {title}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </button>
    );
}

export function TemplatePicker({
    templateType,
    onChange,
}: {
    templateType: TemplateType;
    onChange: (type: TemplateType) => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
            <div className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t('Sample Template Options')}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <TemplateOption
                    title={t('Standard Template')}
                    description={t(
                        'For UP state districts with reference dropdown validation',
                    )}
                    selected={templateType === 'standard'}
                    onSelect={() => onChange('standard')}
                />
                <TemplateOption
                    title={t('Extended Template')}
                    description={t(
                        'Includes "Other Home District" column for out-of-state districts',
                    )}
                    selected={templateType === 'extended'}
                    onSelect={() => onChange('extended')}
                />
            </div>

            <Button
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
                onClick={() => {
                    window.location.href = `${MemberImportController.template.url()}?type=${templateType}`;
                }}
            >
                <Download className="mr-1.5 h-4 w-4" />
                {templateType === 'standard'
                    ? t('Download Standard Template')
                    : t('Download Extended Template')}
            </Button>
        </div>
    );
}
