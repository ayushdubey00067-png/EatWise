import type { LabelMetricsForProfile } from '../types/healthProfile';
import type { FamilyMember, MemberEvaluation } from '../types/familyProfiles';
import { getExtraHealthIssueLabel } from './healthProfile';
import { evaluateLabelForMember, hasMemberRuleChecks } from './familyProfiles';

export type CompareWinner = 'a' | 'b' | 'none';

export interface MemberComparisonResult {
  member: FamilyMember;
  evalA: MemberEvaluation;
  evalB: MemberEvaluation;
  winner: CompareWinner;
  summary: string;
  hasCompleteData: boolean;
}

export interface PacketComparisonResult {
  canCompare: boolean;
  blockedReason: 'food-vs-drink' | null;
  kind: 'food' | 'drink' | null;
  members: MemberComparisonResult[];
}

function getValidKind(scan: LabelMetricsForProfile): 'food' | 'drink' | null {
  if (scan.readable === false) return null;
  return scan.productKind === 'food' || scan.productKind === 'drink' ? scan.productKind : null;
}

function getValidNumber(scan: LabelMetricsForProfile, value: number | null | undefined): number | null {
  if (scan.readable === false) return null;
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

/**
 * Compares two packets across the selected family members using ONLY the existing
 * code-based rules.
 * - Never compares a food with a drink.
 * - Never marks an "Avoid" product as "Better of the two".
 * - Marks "Better of the two" only when BOTH packets have complete data for EVERY
 *   active check of that member, and one packet is strictly better on at least one
 *   check without being worse on any check.
 */
export function comparePacketsForMembers(
  scanA: LabelMetricsForProfile,
  scanB: LabelMetricsForProfile,
  members: FamilyMember[],
  language: 'en' | 'hi' = 'en'
): PacketComparisonResult {
  const hi = language === 'hi';
  const kindA = getValidKind(scanA);
  const kindB = getValidKind(scanB);

  // Strictly block comparing a food with a drink
  if (kindA !== null && kindB !== null && kindA !== kindB) {
    return {
      canCompare: false,
      blockedReason: 'food-vs-drink',
      kind: null,
      members: [],
    };
  }

  const sharedKind: 'food' | 'drink' | null =
    kindA !== null && kindB !== null && kindA === kindB ? kindA : null;

  const sugarA = getValidNumber(scanA, scanA.sugarPer100);
  const sugarB = getValidNumber(scanB, scanB.sugarPer100);
  const sodiumA = getValidNumber(scanA, scanA.sodiumPer100);
  const sodiumB = getValidNumber(scanB, scanB.sodiumPer100);

  const memberResults: MemberComparisonResult[] = members.map((member) => {
    const evalA = evaluateLabelForMember(member, scanA, language);
    const evalB = evaluateLabelForMember(member, scanB, language);

    if (!hasMemberRuleChecks(member)) {
      return {
        member,
        evalA,
        evalB,
        winner: 'none',
        hasCompleteData: false,
        summary: hi
          ? 'कोई स्पष्ट विजेता नहीं — इस सदस्य के लिए कोई जांच नहीं चुनी गई है।'
          : 'No clear winner — no checks selected for this member.',
      };
    }

    // Check completeness across every active check for this member
    const missingChecks: string[] = [];
    let aBetterCount = 0;
    let bBetterCount = 0;

    // 1. Diabetes (sugar per 100 g/ml)
    if (member.diabetes) {
      const fA = evalA.evaluation?.findings.find((f) => f.id === 'diabetes');
      const fB = evalB.evaluation?.findings.find((f) => f.id === 'diabetes');
      if (
        sharedKind === null ||
        sugarA === null ||
        sugarB === null ||
        !fA ||
        !fB ||
        fA.status === 'cannot-judge' ||
        fB.status === 'cannot-judge'
      ) {
        missingChecks.push(hi ? 'चीनी' : 'sugar');
      } else if (sugarA < sugarB) {
        aBetterCount += 1;
      } else if (sugarB < sugarA) {
        bBetterCount += 1;
      }
    }

    // 2. High BP (sodium per 100 g/ml)
    if (member.highBp) {
      const fA = evalA.evaluation?.findings.find((f) => f.id === 'high-bp');
      const fB = evalB.evaluation?.findings.find((f) => f.id === 'high-bp');
      if (
        sharedKind === null ||
        sodiumA === null ||
        sodiumB === null ||
        !fA ||
        !fB ||
        fA.status === 'cannot-judge' ||
        fB.status === 'cannot-judge'
      ) {
        missingChecks.push(hi ? 'सोडियम' : 'sodium');
      } else if (sodiumA < sodiumB) {
        aBetterCount += 1;
      } else if (sodiumB < sodiumA) {
        bBetterCount += 1;
      }
    }

    // 3. Allergies (ingredients & "May contain")
    if (member.allergies.length > 0) {
      const fA = evalA.evaluation?.findings.find((f) => f.id.startsWith('allergies'));
      const fB = evalB.evaluation?.findings.find((f) => f.id.startsWith('allergies'));
      if (!fA || !fB || fA.status === 'cannot-judge' || fB.status === 'cannot-judge') {
        missingChecks.push(hi ? 'एलर्जी' : 'allergies');
      } else {
        const rankA = fA.status === 'no-concern' ? 1 : 0;
        const rankB = fB.status === 'no-concern' ? 1 : 0;
        if (rankA > rankB) aBetterCount += 1;
        else if (rankB > rankA) bBetterCount += 1;
      }
    }

    // 4. Veg check
    if (member.diet === 'veg') {
      const fA = evalA.evaluation?.findings.find((f) => f.id === 'diet-veg');
      const fB = evalB.evaluation?.findings.find((f) => f.id === 'diet-veg');
      if (!fA || !fB || fA.status === 'cannot-judge' || fB.status === 'cannot-judge') {
        missingChecks.push(hi ? 'शाकाहारी जांच' : 'veg check');
      } else {
        const rankA = fA.status === 'no-concern' ? 1 : 0;
        const rankB = fB.status === 'no-concern' ? 1 : 0;
        if (rankA > rankB) aBetterCount += 1;
        else if (rankB > rankA) bBetterCount += 1;
      }
    }

    // 5. Additional health checks
    const issueIdMap: Record<string, string> = {
      cholesterol: 'issue-cholesterol',
      thyroid: 'issue-thyroid',
      pcos: 'issue-pcos',
      kidney: 'issue-kidney',
      acidity: 'issue-acidity',
      uricAcid: 'issue-uric-acid',
      anemia: 'issue-anemia',
      weightLoss: 'issue-weight',
    };
    const extraIssues = Array.isArray(member.healthIssues) ? member.healthIssues : [];
    for (const issue of extraIssues) {
      const fid = issueIdMap[issue];
      if (!fid) continue;
      const fA = evalA.evaluation?.findings.find((f) => f.id === fid);
      const fB = evalB.evaluation?.findings.find((f) => f.id === fid);
      if (!fA || !fB || fA.status === 'cannot-judge' || fB.status === 'cannot-judge') {
        missingChecks.push(getExtraHealthIssueLabel(issue, language));
      } else {
        const rank = (s: string) => (s === 'no-concern' ? 2 : s === 'occasionally' ? 1 : 0);
        const rA = rank(fA.status);
        const rB = rank(fB.status);
        if (rA > rB) aBetterCount += 1;
        else if (rB > rA) bBetterCount += 1;
      }
    }

    // If any check lacks complete readable data, never declare a winner
    if (missingChecks.length > 0 || evalA.status === 'cannot-judge' || evalB.status === 'cannot-judge') {
      return {
        member,
        evalA,
        evalB,
        winner: 'none',
        hasCompleteData: false,
        summary: hi
          ? `कोई स्पष्ट विजेता नहीं — दोनों पैकेट पर पूरी जानकारी नहीं मिली (${missingChecks.join(', ') || 'अस्पष्ट डेटा'})।`
          : `No clear winner — incomplete data on one or both packets (${missingChecks.join(', ') || 'unreadable label'}).`,
      };
    }

    // Strict Pareto dominance: better on >=1 check AND worse on 0 checks
    if (aBetterCount > 0 && bBetterCount === 0) {
      if (evalA.status === 'avoid') {
        return {
          member,
          evalA,
          evalB,
          winner: 'none',
          hasCompleteData: true,
          summary: hi
            ? 'कोई स्पष्ट विजेता नहीं — कम जोखिम वाला पैकेट भी “बचें” श्रेणी में है।'
            : 'No clear winner — even the lower-value option is marked Avoid.',
        };
      }
      return {
        member,
        evalA,
        evalB,
        winner: 'a',
        hasCompleteData: true,
        summary: hi
          ? 'पैकेट 1 आपकी चुनी हुई सभी जांचों में बिना किसी नुकसान के बेहतर है।'
          : 'Packet 1 is better on your selected checks without being worse on any.',
      };
    }

    if (bBetterCount > 0 && aBetterCount === 0) {
      if (evalB.status === 'avoid') {
        return {
          member,
          evalA,
          evalB,
          winner: 'none',
          hasCompleteData: true,
          summary: hi
            ? 'कोई स्पष्ट विजेता नहीं — कम जोखिम वाला पैकेट भी “बचें” श्रेणी में है।'
            : 'No clear winner — even the lower-value option is marked Avoid.',
        };
      }
      return {
        member,
        evalA,
        evalB,
        winner: 'b',
        hasCompleteData: true,
        summary: hi
          ? 'पैकेट 2 आपकी चुनी हुई सभी जांचों में बिना किसी नुकसान के बेहतर है।'
          : 'Packet 2 is better on your selected checks without being worse on any.',
      };
    }

    if (aBetterCount > 0 && bBetterCount > 0) {
      return {
        member,
        evalA,
        evalB,
        winner: 'none',
        hasCompleteData: true,
        summary: hi
          ? 'कोई स्पष्ट विजेता नहीं — एक पैकेट किसी जांच में बेहतर है और दूसरा किसी और में।'
          : 'No clear winner — each packet is better on one check and worse on another.',
      };
    }

    return {
      member,
      evalA,
      evalB,
      winner: 'none',
      hasCompleteData: true,
      summary: hi
        ? 'कोई स्पष्ट विजेता नहीं — आपकी चुनी हुई जांचों पर दोनों पैकेट समान हैं।'
        : 'No clear winner — both packets are tied on your selected checks.',
    };
  });

  return {
    canCompare: true,
    blockedReason: null,
    kind: sharedKind,
    members: memberResults,
  };
}
