<?php

declare(strict_types=1);

namespace App\Support;

/**
 * The tabs that the admin can hide in Settings. A tab is known by the name of its
 * route, such as "incharges.media".
 */
class ProfileTabs
{
    /**
     * Module => its tabs, in the order of the page. Not here, so always shown: the overview,
     * and the players of a team, because its print page uses the same address.
     */
    public const MODULES = [
        'members' => ['teams', 'events', 'performance', 'external-coaching', 'special-achievements', 'promotions', 'changelog', 'media', 'status'],
        'coaches' => ['assignments', 'sports', 'certifications', 'achievements', 'special-achievements', 'promotions', 'media', 'changelog', 'status'],
        'incharges' => ['achievements', 'teams', 'special-achievements', 'promotions', 'media', 'status', 'changelog'],
        'external-coaches' => ['documents', 'assignments'],
        'teams' => ['coaches', 'incharge', 'changelog'],
    ];

    /** @return list<string> The route names of all tabs that can be hidden. */
    public static function names(): array
    {
        $names = [];

        foreach (self::MODULES as $module => $tabs) {
            foreach ($tabs as $tab) {
                $names[] = "{$module}.{$tab}";
            }
        }

        return $names;
    }

    /** @return list<string> The route names of the tabs that are hidden now. */
    public static function hidden(): array
    {
        $hidden = Organisation::current()->hidden_profile_tabs ?? [];

        return array_values(array_intersect(self::names(), $hidden));
    }
}
