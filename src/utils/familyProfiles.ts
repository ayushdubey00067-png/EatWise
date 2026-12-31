import type {
  AllergyKey,
  ExtraHealthIssueKey,
  LabelMetricsForProfile,
} from '../types/healthProfile';
import type { FamilyMember, MemberEvaluation } from '../types/familyProfiles';
import {
  ALLERGY_OPTIONS,
  HEALTH_PROFILE_STORAGE_KEY,
  VALID_EXTRA_HEALTH_ISSUES,
  evaluateLabelForProfile,
  hasActiveHealthProfile,
  loadHealthProfile,
} from './healthProfile';

export const FAMILY_PROFILES_STORAGE_KEY = 'eatwise_family_profiles_v1';
export const FAMILY_MIGRATION_DONE_KEY = 'eatwise_family_migration_done_v1';
export const MAX_FAMILY_MEMBERS = 5;

const VALID_ALLERGIES = new Set<AllergyKey>(ALLERGY_OPTIONS.map((a) => a.key));

function sanitizeMember(raw: unknown): FamilyMember | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<FamilyMember>;
  const nickname = typeof obj.nickname === 'string' ? obj.nickname.trim().slice(0, 28) : '';
  const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : '';
  if (!nickname || !id) return null;

  const allergies = Array.isArray(obj.allergies)
    ? Array.from(
        new Set(obj.allergies.filter((k): k is AllergyKey => VALID_ALLERGIES.has(k as AllergyKey)))
      )
    : [];
  const healthIssues = Array.isArray(obj.healthIssues)
    ? Array.from(
        new Set(
          obj.healthIssues.filter((k): k is ExtraHealthIssueKey =>
            VALID_EXTRA_HEALTH_ISSUES.has(k as ExtraHealthIssueKey)
          )
        )
      )
    : [];
  const diet = obj.diet === 'veg' || obj.diet === 'non-veg' ? obj.diet : 'none';

  return {
    id,
    nickname,
    diabetes: Boolean(obj.diabetes),
    highBp: Boolean(obj.highBp),
    healthIssues,
    allergies,
    diet,
  };
}

export function normalizeNickname(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function createMemberId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `member-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function saveFamilyProfiles(members: FamilyMember[]): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = members.slice(0, MAX_FAMILY_MEMBERS);
    window.localStorage.setItem(FAMILY_PROFILES_STORAGE_KEY, JSON.stringify(trimmed));
    window.localStorage.setItem(FAMILY_MIGRATION_DONE_KEY, '1');
  } catch {
    // ignore storage quota errors
  }
}

function readStoredFamilyArray(): FamilyMember[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(FAMILY_PROFILES_STORAGE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .map(sanitizeMember)
      .filter((m): m is FamilyMember => m !== null)
      .slice(0, MAX_FAMILY_MEMBERS);
  } catch {
    return null;
  }
}

/**
 * Loads family profiles from localStorage.
 * Runs a ONE-TIME migration from the legacy single Health Profile key into a
 * first member named "Me". Once FAMILY_MIGRATION_DONE_KEY is set to "1",
 * deleting "Me" or all members will NEVER bring them back.
 */
export function loadFamilyProfiles(): FamilyMember[] {
  if (typeof window === 'undefined') return [];

  try {
    const migrationDone = window.localStorage.getItem(FAMILY_MIGRATION_DONE_KEY) === '1';
    const stored = readStoredFamilyArray();

    if (migrationDone) {
      return stored ?? [];
    }

    // If family profiles already exist before the flag was written, keep them and lock migration
    if (stored !== null) {
      window.localStorage.setItem(FAMILY_MIGRATION_DONE_KEY, '1');
      return stored;
    }

    // First-time migration from legacy single Health Profile
    const legacyRaw = window.localStorage.getItem(HEALTH_PROFILE_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = loadHealthProfile();
      if (hasActiveHealthProfile(legacy)) {
        const migrated: FamilyMember[] = [
          {
            id: 'member-me',
            nickname: 'Me',
            diabetes: legacy.diabetes,
            highBp: legacy.highBp,
            healthIssues: Array.isArray(legacy.healthIssues) ? [...legacy.healthIssues] : [],
            allergies: [...legacy.allergies],
            diet: legacy.diet,
          },
        ];
        saveFamilyProfiles(migrated);
        return migrated;
      }
    }

    // No legacy active profile to migrate — mark migration complete with empty list
    saveFamilyProfiles([]);
    return [];
  } catch {
    return [];
  }
}

/**
 * Returns true if the member has at least one rule check configured.
 * Note: "non-veg" alone does NOT restrict ingredients, so it counts as NO checks selected.
 */
export function hasMemberRuleChecks(member: FamilyMember): boolean {
  return (
    member.diabetes ||
    member.highBp ||
    (member.healthIssues?.length ?? 0) > 0 ||
    member.allergies.length > 0 ||
    member.diet === 'veg'
  );
}

export function evaluateLabelForMember(
  member: FamilyMember,
  scan: LabelMetricsForProfile,
  language: 'en' | 'hi' = 'en'
): MemberEvaluation {
  const hi = language === 'hi';

  if (!hasMemberRuleChecks(member)) {
    return {
      member,
      status: 'no-checks',
      headline: hi ? 'कोई जांच नहीं चुनी गई' : 'No checks selected',
      reason: hi
        ? 'इस सदस्य के लिए कोई हेल्थ जांच, एलर्जी या शाकाहारी नियम नहीं चुना गया है।'
        : 'No health check, allergy, or veg rule is selected for this member.',
      evaluation: null,
    };
  }

  // Evaluate using the existing code-based rule engine (strip non-veg so it never adds a spurious row)
  const profileForRules = {
    diabetes: member.diabetes,
    highBp: member.highBp,
    healthIssues: Array.isArray(member.healthIssues) ? member.healthIssues : [],
    allergies: member.allergies,
    diet: member.diet === 'veg' ? ('veg' as const) : ('none' as const),
  };

  const evaluation = evaluateLabelForProfile(profileForRules, scan, language);
  const matching = evaluation.findings.filter((f) => f.status === evaluation.overall);
  const reason =
    matching.length > 0
      ? matching.map((f) => f.reason).join(' ')
      : evaluation.summary;

  return {
    member,
    status: evaluation.overall,
    headline:
      evaluation.overall === 'cannot-judge'
        ? hi
          ? 'अंदाज़ा नहीं'
          : 'Cannot judge'
        : evaluation.headline,
    reason,
    evaluation,
  };
}
