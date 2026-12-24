import { formatDate, parseDateValue } from '@/lib/dates';
import { humanizeCode, printValue } from '@/lib/print-values';

type Translate = (key: string) => string;

/** Change-log subjects as they read in the printed timeline. */
const SUBJECT_NAMES: Record<string, { en: string; hi: string }> = {
    Member: { en: 'member profile', hi: 'सदस्य प्रोफाइल' },
    Status: { en: 'status', hi: 'स्थिति' },
    'Team membership': { en: 'team membership', hi: 'टीम सदस्यता' },
    'Tournament participation': {
        en: 'tournament participation',
        hi: 'प्रतियोगिता सहभागिता',
    },
    Achievement: { en: 'achievement', hi: 'उपलब्धि' },
    Promotion: { en: 'promotion', hi: 'पदोन्नति' },
    'Promotion evidence': { en: 'promotion evidence', hi: 'पदोन्नति प्रमाण' },
    MemberSport: { en: 'playable sport', hi: 'खेल योग्यता' },
};

/** Changed fields as they read in the printed timeline. */
const FIELD_NAMES: Record<string, { en: string; hi: string }> = {
    Name: { en: 'the name', hi: 'नाम' },
    "Father's name": { en: "the father's name", hi: 'पिता का नाम' },
    PNO: { en: 'the PNO', hi: 'पीएनओ' },
    Rank: { en: 'the rank', hi: 'रैंक' },
    Gender: { en: 'the gender', hi: 'लिंग' },
    'Date of birth': { en: 'the date of birth', hi: 'जन्म तिथि' },
    Mobile: { en: 'the mobile number', hi: 'मोबाइल नंबर' },
    Status: { en: 'the status', hi: 'स्थिति' },
    Category: { en: 'the player category', hi: 'खिलाड़ी श्रेणी' },
    Level: { en: 'the player level', hi: 'खिलाड़ी स्तर' },
    Sport: { en: 'the sport', hi: 'खेल' },
    'Sport event': { en: 'the sport event', hi: 'खेल इवेंट' },
    Unit: { en: 'the unit', hi: 'यूनिट' },
    'Home district': { en: 'the home district', hi: 'गृह जनपद' },
    'Posting unit / district': {
        en: 'the posting unit / district',
        hi: 'तैनाती इकाई / जनपद',
    },
    'Joining date': { en: 'the joining date', hi: 'जॉइनिंग तिथि' },
    'Blood group': { en: 'the blood group', hi: 'ब्लड ग्रुप' },
    Caste: { en: 'the caste', hi: 'जाति' },
    'Initial rank': { en: 'the initial rank', hi: 'भर्ती पद' },
    'Promotion date': { en: 'the promotion date', hi: 'पदोन्नति तिथि' },
    'Team since': { en: 'the team-since date', hi: 'टीम से जुड़ने की तिथि' },
    'Home address': { en: 'the home address', hi: 'गृह पता' },
    'Other notes': { en: 'the notes', hi: 'टिप्पणी' },
    Photo: { en: 'the member photo', hi: 'सदस्य फोटो' },
    'Effective on': { en: 'the effective date', hi: 'प्रभावी तिथि' },
    Reason: { en: 'the reason', hi: 'कारण' },
    Team: { en: 'the team', hi: 'टीम' },
    Session: { en: 'the session', hi: 'सत्र' },
    Role: { en: 'the role', hi: 'भूमिका' },
    'Joined on': { en: 'the joining date', hi: 'जुड़ने की तिथि' },
    'Left on': { en: 'the leaving date', hi: 'छोड़ने की तिथि' },
    Event: { en: 'the event', hi: 'इवेंट' },
    Position: { en: 'the position', hi: 'स्थान' },
    Medal: { en: 'the medal', hi: 'पदक' },
    Remarks: { en: 'the remarks', hi: 'टिप्पणी' },
    Period: { en: 'the period', hi: 'अवधि' },
    Competition: { en: 'the competition', hi: 'प्रतियोगिता' },
    'Event date': { en: 'the event date', hi: 'इवेंट तिथि' },
    Venue: { en: 'the venue', hi: 'स्थान' },
    'Sport discipline': { en: 'the sport discipline', hi: 'खेल अनुशासन' },
    'Sort order': { en: 'the display order', hi: 'क्रम' },
    'From rank': { en: 'the previous rank', hi: 'पूर्व रैंक' },
    'To rank': { en: 'the promoted rank', hi: 'नई रैंक' },
    'Cash reward amount': {
        en: 'the cash reward amount',
        hi: 'नकद पुरस्कार राशि',
    },
    'Cash reward date': { en: 'the cash reward date', hi: 'नकद पुरस्कार तिथि' },
    'Cash reward reference': {
        en: 'the cash reward reference',
        hi: 'नकद पुरस्कार संदर्भ',
    },
    'Cash reward remarks': {
        en: 'the cash reward remarks',
        hi: 'नकद पुरस्कार टिप्पणी',
    },
    'Evidence type': { en: 'the evidence type', hi: 'प्रमाण प्रकार' },
    Evidence: { en: 'the evidence', hi: 'प्रमाण' },
};

const DATE_FIELDS = new Set([
    'Date of birth',
    'Joining date',
    'Promotion date',
    'Team since',
    'Effective on',
    'Joined on',
    'Left on',
    'Event date',
    'Cash reward date',
    'Awarded on',
    'Start date',
    'End date',
    'Attendance date',
    'Update date',
]);

export function timelineSubject(subject: string, locale: string): string {
    const name = subject || 'Other';
    const configured = SUBJECT_NAMES[name];

    if (locale === 'en') {
        return configured?.en ?? name.toLowerCase();
    }

    return configured?.hi ?? name;
}

export function timelineField(
    field: string,
    locale: string,
    t: Translate,
): string {
    const configured = FIELD_NAMES[field];

    if (configured) {
        return locale === 'en' ? configured.en : configured.hi;
    }

    const translated = t(field);

    if (translated === field) {
        return humanizeCode(field);
    }

    return locale === 'en' ? translated.toLowerCase() : translated;
}

/** Date, with the time when the value has one. */
export function timelineTime(value: string): string {
    const date = parseDateValue(value);

    if (!date) {
        return value;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return formatDate(date);
    }

    return `${formatDate(date)} ${date.toTimeString().slice(0, 5)}`;
}

export function timelineValue(
    field: string,
    value: string | null,
    t: Translate,
): string {
    if (!value) {
        return '';
    }

    if (DATE_FIELDS.has(field)) {
        return formatDate(value);
    }

    if (field.toLowerCase().includes('amount') && !value.includes('₹')) {
        return `₹${value}`;
    }

    return String(printValue(value, t) ?? value);
}
