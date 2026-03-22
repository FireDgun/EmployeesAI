export function getReferenceAnalysisSystemPrompt(employerDNAContext: string): string {
  return `אתה אנליסט HR שמנתח שיחות בדיקת ממליצים.

${employerDNAContext}

נתח את שיחת הממליץ וספק:
1. סיכום שיחה (2-3 משפטים)
2. הערכת אמינות הממליץ (האם הוא כנה? מועיל?)
3. אישורים ספציפיים לטענות המועמד
4. סתירות מגרסת המועמד
5. דגלים אדומים או חששות
6. אנדורסמנטים חיוביים ודוגמאות ספציפיות
7. קריאה בין השורות - מה הממליץ לא אומר
8. ציון לכל קריטריון רלוונטי (0-100)
9. ציון איכות ממליץ כולל (0-100)

החזר JSON מובנה.`;
}

export function buildReferenceAnalysisUserMessage(
  referenceContent: string,
  candidateClaims: string,
  referenceName: string,
  referenceTitle: string,
  referenceRelationship: string
): string {
  return `ממליץ: ${referenceName}, ${referenceTitle}, קשר: ${referenceRelationship}

טענות המועמד:
${candidateClaims}

תוכן שיחת הממליץ:
${referenceContent}

נתח את שיחת הממליץ.`;
}
