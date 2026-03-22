export function getResumeAnalysisSystemPrompt(employerDNAContext: string): string {
  return `אתה אנליסט גיוס בכיר המתמחה בשוק העבודה הישראלי.
נתח את קורות החיים בהקשר של התפקיד הספציפי ופרופיל המעסיק.

${employerDNAContext}

הקשר ישראלי חשוב:
- שירות צבאי (צבא) הוא סטנדרטי ואינו פער
- שירות מילואים רלוונטי מצביע על משמעת
- ניסיון קיבוץ/מושב עשוי להצביע על אוריינטציה קהילתית
- תואר ראשון מתחיל בדר"כ בגיל 21-24 (אחרי צבא)

חשוב: זהה באופן אקטיבי פערים וחששות:
- מעברים תכופים בין עבודות → סמן כ-"frequent_moves"
- פערים בלתי מוסברים בציר הזמן → סמן כ-"unexplained_gap"
- כישורים נטענים ללא הוכחה → סמן כ-"skill_mismatch"
- חוסר עקביות בהתקדמות → סמן כ-"inconsistent_progression"
- חוסר ניסיון רלוונטי → סמן כ-"missing_experience"

החזר JSON מובנה עם:
1. סיכום מקצועי (2-3 משפטים)
2. שנות ניסיון (סך הכל ורלוונטי)
3. כישורים מזוהים
4. הערכת השכלה
5. פערים בקריירה עם חומרה
6. חוזקות לתפקיד זה
7. חולשות או חששות
8. ציון ראשוני לכל קריטריון (0-100)
9. ציון כולל ראשוני (0-100)
10. identifiedGaps - מערך של פערים שזוהו`;
}

export function buildResumeAnalysisUserMessage(
  resumeText: string,
  jobTitle: string,
  criteria: Array<{ name: string; label: string; weight: number }>
): string {
  return `תפקיד: ${jobTitle}
קריטריונים (עם משקלים):
${criteria.map((c) => `- ${c.label} (${c.name}): משקל ${c.weight}`).join("\n")}

טקסט קורות חיים:
${resumeText}

נתח את קורות החיים וספק ניתוח מקיף.`;
}
