import type { HomeDistrictDetails } from '@/components/shared/home-district';
import type { PromotionRecordBase } from '@/components/shared/promotions/types';

type NamedItem = { id: number; name: string };

export type Incharge = {
    id: number;
    full_name: string;
    full_name_en: string | null;
    father_name: string | null;
    gender: string | null;
    date_of_birth: string | null;
    blood_group: string | null;
    mobile: string | null;
    email: string | null;
    address: string | null;
    home_district_id: number | null;
    other_home_district: string | null;
    home_district: HomeDistrictDetails | null;
    pno: string;
    rank: string | null;
    initial_rank: string | null;
    joining_date: string | null;
    promotion_date: string | null;
    /** Posted at a unit or in a district, never both. */
    unit_id: number | null;
    unit: NamedItem | null;
    district_id: number | null;
    district: NamedItem | null;
    status: string;
    remarks: string | null;
    photo_path: string | null;
};

/** A promotion or cash reward of the in-charge. */
export type InchargePromotion = PromotionRecordBase & {
    recorded_by_name: string | null;
};

export type InchargeAssignment = {
    id: number;
    assigned_at: string | null;
    assignment_reason: string | null;
    is_current: boolean;
    team: {
        id: number;
        name: string;
        location_label: string | null;
        session: { id: number; name: string } | null;
    } | null;
};
