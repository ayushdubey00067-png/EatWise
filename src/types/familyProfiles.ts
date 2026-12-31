import type {
  AllergyKey,
  DietPreference,
  ExtraHealthIssueKey,
  ForYouEvaluation,
  HealthProfile,
  VerdictStatus,
} from './healthProfile';

export interface FamilyMember extends HealthProfile {
  id: string;
  nickname: string;
  diabetes: boolean;
  highBp: boolean;
  healthIssues: ExtraHealthIssueKey[];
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
