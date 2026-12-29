import { useForm, usePage } from '@inertiajs/react';
import { PanelTop } from 'lucide-react';
import ProfileTabsController from '@/actions/App/Http/Controllers/Settings/ProfileTabsController';
import InputError from '@/components/input-error';
import { SettingsForm } from '@/components/settings/settings-form';
import { SwitchTile } from '@/components/shared/switch-tile';
import type { ProfileModule } from '@/hooks/use-is-tab-shown';
import { useTranslation } from '@/hooks/use-translation';
import { MODULE_LABELS } from './module-labels';

export type ModuleTabs = Record<ProfileModule, string[]>;

/** A switch for each tab, grouped by module. A tab is shown while its switch is on. */
export function ProfileTabsForm({ modules }: { modules: ModuleTabs }) {
    const { t } = useTranslation();
    const form = useForm({
        hidden_profile_tabs: usePage().props.hiddenProfileTabs,
    });
    const hidden = form.data.hidden_profile_tabs;

    function setShown(name: string, isShown: boolean): void {
        const others = hidden.filter((value) => value !== name);
        form.setData(
            'hidden_profile_tabs',
            isShown ? others : [...others, name],
        );
    }

    return (
        <SettingsForm
            icon={PanelTop}
            title={t('Tabs of the profile pages')}
            description={t('A tab is shown while its switch is on')}
            recordName={t('Profile tabs')}
            note={t('Hiding a tab deletes nothing.')}
            submitLabel={t('Save')}
            // Opening the page again brings back the saved choice.
            cancelUrl={ProfileTabsController.edit.url()}
            isSaving={form.processing}
            onSave={() => form.submit(ProfileTabsController.update())}
        >
            {(Object.keys(MODULE_LABELS) as ProfileModule[]).map((module) => (
                <fieldset key={module} className="col-span-full">
                    <legend className="mb-2 text-sm font-medium">
                        {t(MODULE_LABELS[module].label)}
                    </legend>
                    <div className="grid gap-2 @lg:grid-cols-2 @4xl:grid-cols-3">
                        {modules[module].map((tab) => {
                            const name = `${module}.${tab}`;

                            return (
                                <SwitchTile
                                    key={name}
                                    label={t(MODULE_LABELS[module].tabs[tab])}
                                    isOn={!hidden.includes(name)}
                                    onChange={(isOn) => setShown(name, isOn)}
                                />
                            );
                        })}
                    </div>
                </fieldset>
            ))}
            <div className="col-span-full space-y-1 text-sm text-muted-foreground">
                <p>
                    {t(
                        'The overview and the players of a team are always shown.',
                    )}
                </p>
                <InputError message={form.errors.hidden_profile_tabs} />
            </div>
        </SettingsForm>
    );
}
