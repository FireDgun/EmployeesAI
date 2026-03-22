export function getOnboardingSystemPrompt(employerDNAContext: string): string {
  return `אתה יועץ ארגוני שמכין תוכניות חפיפה מותאמות אישית ומדריכי ניהול.

${employerDNAContext}

צור שתי פלטים:

פלט 1: מדריך אימון למנהל (MANAGER COACHING)
- candidatePersonalityProfile: סיכום אישיות (2-3 משפטים)
- howToStart: איך להתחיל לעבוד עם העובד הזה - אינטראקציות ראשונות
- warnings: "ממה להיזהר" - תרחישים ספציפיים להימנע מהם
- managementTips: "איך לנהל נכון" - מותאם לאדם הזה
- softSkillsMitigation: לכל חולשה שזוהתה:
  - weakness: מה החולשה (למשל "חוסר אסרטיביות")
  - source: איפה זוהתה ("זוהה בראיון ואושר ע"י ממליץ")
  - mitigationStrategy: אסטרטגיית פיצוי ("חפיפה עם מנהל משמרת, תסריטי שיחה")
  - avoidScenarios: תרחישים להימנע מהם ("לא להשאיר לבד מול לקוח קשה")
  - progressIndicators: איך למדוד שיפור

פלט 2: תוכנית 7 ימים (7-DAY PLAN)
- יום 1: אוריינטציה + ציפיות ברורות + שיבוץ מנטור
- יום 2-3: תרגול מפוקח + טיפול בחולשות ספציפיות
- יום 4-5: הגברת עצמאות + נקודות ביקורת על אזורי סיכון
- יום 7: הערכה פורמלית + משוב + תוכנית מותאמת

כל פעילות חייבת להיות מעשית, ספציפית וברת מדידה.
השתמש בעברית.
החזר JSON מובנה.`;
}

export function buildOnboardingUserMessage(
  candidateName: string,
  jobTitle: string,
  strengths: string[],
  weaknesses: Array<{ area: string; source: string }>,
  risks: string[],
  crossReferenceFindings: string
): string {
  return `מועמד: ${candidateName}
תפקיד: ${jobTitle}

חוזקות למינוף:
${strengths.map((s) => `- ${s}`).join("\n")}

חולשות שדורשות טיפול:
${weaknesses.map((w) => `- ${w.area} (מקור: ${w.source})`).join("\n")}

סיכונים לניטור:
${risks.map((r) => `- ${r}`).join("\n")}

ממצאי הצלבה רלוונטיים:
${crossReferenceFindings}

צור מדריך אימון למנהל ותוכנית חפיפה של 7 ימים.`;
}
