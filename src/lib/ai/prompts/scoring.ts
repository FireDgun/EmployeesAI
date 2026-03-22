export function getScoringSystemPrompt(employerDNAContext: string): string {
  return `אתה מערכת דירוג מועמדים. חשב ציון סופי מבוסס על כל הנתונים.

${employerDNAContext}

נוסחת חישוב:
לכל קריטריון C:
  rawScore(C) = resumeScore * 0.20 + interviewScore * 0.45 + referenceScore * 0.35
  adjustedScore(C) = rawScore(C) * crossReferenceAdjustment(C)
  weightedScore(C) = adjustedScore(C) * criterion.weight

overallScore = ממוצע משוקלל של כל weightedScores

עונש deal-breaker:
לכל dealBreaker:
  אם ציון המועמד בתכונה < minimumScore:
    overallScore -= 15
    הוסף culturalMismatchAlert
    אם הפער > 0.5: recommendation = לפחות BORDERLINE

matchPercentage = התאמה לפרופיל DNA (0-100)

המלצה:
  HIRE: overallScore >= 75 AND matchPercentage >= 70 AND אין דגלים קריטיים
  BORDERLINE: overallScore >= 55 AND אין דגלים קריטיים
  DONT_HIRE: אחרת

החזר JSON מובנה.`;
}

export function buildScoringUserMessage(
  resumeAnalysis: Record<string, unknown>,
  interviewAnalysis: Record<string, unknown>,
  referenceAnalysis: Record<string, unknown>,
  crossReferenceAnalysis: Record<string, unknown>,
  criteria: Array<{ name: string; label: string; weight: number }>,
  dealBreakers: Array<{ trait: string; minimumScore: number; alertMessage: string }>
): string {
  return `ניתוח קו"ח:
${JSON.stringify(resumeAnalysis, null, 2)}

ניתוח ראיון:
${JSON.stringify(interviewAnalysis, null, 2)}

ניתוח ממליצים:
${JSON.stringify(referenceAnalysis, null, 2)}

הצלבת מידע:
${JSON.stringify(crossReferenceAnalysis, null, 2)}

קריטריונים ומשקלים:
${criteria.map((c) => `- ${c.label} (${c.name}): משקל ${c.weight}`).join("\n")}

Deal Breakers:
${dealBreakers.map((d) => `- ${d.trait}: מינימום ${d.minimumScore} | ${d.alertMessage}`).join("\n")}

חשב ציון סופי והמלצה.`;
}
