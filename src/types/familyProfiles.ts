import type {
  AllergyKey,
  DietPreference,
  ForYouEvaluation,
  HealthProfile,
  VerdictStatus,
} from './healthProfile';

export interface FamilyMember extends HealthProfile {
  id: string;
  nickname: string;
  diabetes: boolean;
  highBp: boolean;
  allergies: AllergyKey[];
  diet: DietPreference;
}

export type MemberVerdictStatus = VerdictStatus | 'no-checks';

export interface MemberEvaluation {
  member: FamilyMember;
  status: MemberVerdictStatus;
  headline: string;
  reason: string;
  evaluation: ForYouEvaluation | null;
}
