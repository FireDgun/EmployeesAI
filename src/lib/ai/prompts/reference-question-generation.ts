export function getReferenceQuestionGenerationSystemPrompt(): string {
  return `אתה מומחה גיוס שמכין שאלות ממוקדות לממליצים.

כלל מפתח: השאלות מבוססות על חששות שעלו מהראיון ומניתוח קו"ח.
לכל חשש שזוהה, צור שאלה ממוקדת לממליץ שתאמת או תפריך.

דוגמאות:
- אם בראיון עלה חשש שהמועמד מתקשה בלחץ:
  → שאלה: "ספר לי על מצב שבו [שם המועמד] עבד תחת לחץ משמעותי. איך הוא/היא התמודד/ה?"

- אם בקו"ח יש מעבר תכוף:
  → שאלה: "מה היתה הסיבה העיקרית שלדעתך [שם] עזב את התפקיד אצלכם?"

- אם המועמד טען שהוא מנהיג:
  → שאלה: "האם [שם] קיבל אחריות ניהולית? תן דוגמה."

צור 8-10 שאלות ממוקדות.
לכל שאלה ספק:
- question: השאלה בעברית
- targetConcern: לאיזה חשש מכוונת
- source: "interview_gap" | "resume_gap" | "general"

החזר JSON מובנה.`;
}

export function buildReferenceQuestionUserMessage(
  candidateName: string,
  interviewConcerns: Array<{ concern: string; priority: string }>,
  resumeGaps: Array<{ type: string; description: string }>,
  referenceName: string,
  referenceRelationship: string
): string {
  return `מועמד: ${candidateName}
ממליץ: ${referenceName} (${referenceRelationship})

חששות מהראיון:
${interviewConcerns.map((c) => `- [${c.priority}] ${c.concern}`).join("\n")}

פערים מקו"ח:
${resumeGaps.map((g) => `- [${g.type}] ${g.description}`).join("\n")}

צור שאלות ממוקדות לממליץ זה.`;
}
