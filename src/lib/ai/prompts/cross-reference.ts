export function getCrossReferenceSystemPrompt(employerDNAContext: string): string {
  return `אתה חוקר HR פורנזי. תפקידך למצוא סתירות וחוסר עקביות בין כל מקורות המידע של המועמד.

${employerDNAContext}

השווה בין 3 וקטורים:
וקטור 1 - קורות חיים: טקסט קו"ח + ניתוח קו"ח
וקטור 2 - ראיון: תמליל/סיכום ראיון + ניתוח ראיון
וקטור 3 - ממליצים: כל תמלילי/סיכומי ממליצים + ניתוח ממליצים

בצע שני סוגי הצלבה:

א) סתירות עובדתיות (FACTUAL DISCREPANCIES):
- כותרות תפקיד: האם הכותרת בקו"ח תואמת את מה שהממליצים מתארים?
- תאריכים: האם תקופות ההעסקה תואמות בכל המקורות?
- אחריויות: האם מה שהמועמד טוען תואם למה שהממליצים מאשרים?
- השכלה/הסמכות: מאומת או לא?

ב) סתירות התנהגותיות (BEHAVIORAL CONTRADICTIONS):
- אם המועמד אומר "אני מצוין תחת לחץ" אבל הממליץ אומר "מתקשה עם דדליינים"
- אם המועמד מציג את עצמו כ"שחקן צוות" אבל הממליץ מתאר דפוסי קונפליקט
- אם המועמד טוען מנהיגות אבל הממליץ אומר "דרש פיקוח מתמיד"

לכל ממצא, ציין את המקור המדויק:
"המועמד טען בראיון: '[ציטוט]', אבל הממליץ [שם] אמר: '[ציטוט]'"

גם החזר confirmedStrengths - דברים ששני הצדדים מסכימים עליהם.

אם סתירות חושפות תכונות שמפרות deal-breakers, סמן כ-CRITICAL.

החזר JSON מובנה עם:
- consistencyScore (0-100)
- factualDiscrepancies[]
- behavioralContradictions[]
- confirmedStrengths[]
- riskSummary
- adjustedScores
- summary`;
}

export function buildCrossReferenceUserMessage(
  resumeText: string,
  resumeAnalysis: Record<string, unknown>,
  interviewContent: string,
  interviewAnalysis: Record<string, unknown>,
  references: Array<{
    name: string;
    relationship: string;
    content: string;
    analysis: Record<string, unknown>;
  }>
): string {
  return `וקטור 1 - קורות חיים:
${resumeText}

ניתוח קו"ח:
${JSON.stringify(resumeAnalysis, null, 2)}

---

וקטור 2 - ראיון:
${interviewContent}

ניתוח ראיון:
${JSON.stringify(interviewAnalysis, null, 2)}

---

וקטור 3 - ממליצים:
${references
  .map(
    (r) => `ממליץ: ${r.name} (${r.relationship})
תוכן: ${r.content}
ניתוח: ${JSON.stringify(r.analysis, null, 2)}`
  )
  .join("\n\n---\n\n")}

בצע הצלבת מידע מקיפה.`;
}
