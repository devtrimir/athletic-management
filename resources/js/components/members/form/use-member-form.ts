import { useForm } from '@inertiajs/react';
import {
    store as storeMember,
    update as updateMember,
} from '@/actions/App/Http/Controllers/MemberController';
import { initialMemberFormData, memberPayload } from './form-data';
import { OTHER_VALUE } from './options';
import type {
    EditableMember,
    MemberFormData,
    MemberFormOptions,
} from './types';
import { useOtherChoice, useRankChoice } from './use-other-choice';

export type MemberForm = ReturnType<typeof useMemberForm>;

/** State and saving for the member form. Without a member it creates one. */
export function useMemberForm(
    options: MemberFormOptions,
    member?: EditableMember,
) {
    const initialData = initialMemberFormData(member);
    const { data, setData, post, patch, transform, errors, processing } =
        useForm<MemberFormData>(initialData);

    // Kept here, not in the fields, because a field is removed when its tab closes.
    const rankChoice = useRankChoice(initialData.rank, options.ranks);
    const initialRankChoice = useRankChoice(
        initialData.initial_rank,
        options.ranks,
    );
    const homeDistrictChoice = useOtherChoice(
        initialData.other_home_district
            ? OTHER_VALUE
            : initialData.home_district_id,
        initialData.other_home_district,
    );

    function submit(event: React.FormEvent): void {
        event.preventDefault();
        transform(memberPayload);

        if (member) {
            patch(updateMember.url(member));
        } else {
            post(storeMember.url());
        }
    }

    return {
        options,
        data,
        setData,
        errors,
        processing,
        rankChoice,
        initialRankChoice,
        homeDistrictChoice,
        submit,
    };
}
