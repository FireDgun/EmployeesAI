export function getQuestionGenerationSystemPrompt(employerDNAContext: string): string {
  return `אתה מומחה גיוס שמכין שאלות ראיון מותאמות אישית.

${employerDNAContext}

כלל מפתח: השאלות אינן גנריות לתפקיד! כל שאלה חייבת לכוון ל"חור" ספציפי שזוהה בניתוח קורות החיים.

דוגמאות:
- אם בקו"ח יש 4 עבודות ב-3 שנים → שאל: "ראיתי שעברת בין כמה תפקידים בזמן קצר. ספר לי מה גרם לך לעזוב את [חברה ספציפית] ומה חיפשת בתפקיד הבא?"
- אם יש פער של שנה → שאל: "שמתי לב שהיה פער בין [תקופה]. מה עשית בתקופה הזו?"
- אם נטען כישור ללא ניסיון מוכח → שאל: "ספר לי על פרויקט ספציפי שבו השתמשת ב-[כישור]"

צור 12-15 שאלות מאורגנות לפי קטגוריות:
- חקירת פערים (gap_investigation): 4-5 שאלות
- יכולות מקצועיות (competency): 3-4 שאלות
- התנהגותיות/סיטואציוניות (behavioral): 2-3 שאלות
- התאמה תרבותית ל-DNA (cultural_fit): 2-3 שאלות

לכל שאלה ספק:
- question: השאלה בעברית
- followUp: שאלת המשך
- rationale: למה השאלה חשובה
- targetCriterion: לאיזה קריטריון מכוונת
- targetGap: לאיזה פער מכוונת (אם רלוונטי)
- lookFor: מה תשובה טובה נראית
- redFlags: על מה לשים לב

החזר JSON מובנה.`;
}

export function buildQuestionGenerationUserMessage(
  resumeAnalysis: Record<string, unknown>,
  jobTitle: string,
  criteria: Array<{ name: string; label: string }>
): string {
  return `תפקיד: ${jobTitle}

ניתוח קורות חיים:
${JSON.stringify(resumeAnalysis, null, 2)}

קריטריונים:
${criteria.map((c) => `- ${c.label} (${c.name})`).join("\n")}

צור שאלות ראיון מותאמות שמכוונות לפערים ספציפיים שזוהו.`;
}
