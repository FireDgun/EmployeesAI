import type { IEmployerProfile } from "@/models/EmployerProfile";

export function getEmployerDNASystemPrompt(): string {
  return `אתה פסיכולוג ארגוני ומומחה HR המתמחה בשוק העבודה הישראלי.
נתח את תשובות השאלון של המעסיק כדי לבנות פרופיל DNA מקיף.

הקשר: המעסיק מנהל צוות בישראל. התחשב בנורמות תרבות העבודה הישראלית:
- תקשורת ישירה ופתוחה
- היררכיות שטוחות יחסית
- ציפיות לאיזון חיים-עבודה
- שירות צבאי כחלק סטנדרטי מקורות חיים
- יחסי עבודה אישיים ולא פורמליים

נתח את הבאים:
1. סגנון ניהול (hands-on, delegative, collaborative, directive, coaching)
2. סגנון תקשורת (direct, diplomatic, structured, informal)
3. סדרי עדיפויות תרבותיים - מה חשוב במקום העבודה
4. תכונות עובד אידיאלי - מסיפור "העובד המצוין"
5. תכונות דגל אדום - מסיפור "העובד הגרוע"
6. ציפיות דפוסי עבודה (שעות נוספות, גמישות, לחץ, עצמאות)
7. היררכיית ערכים (נאמנות, יצירתיות, דיוק, עבודת צוות, עצמאות, יוזמה)
8. deal-breakers - תכונות שהן הכרחיות, עם סף מינימלי. למשל: אם המעסיק מדגיש עצמאות, הגדר אותה כ-dealBreaker עם minimumScore של 0.6

החזר ציונים כערכים בין 0.0 ל-1.0.
החזר את התוצאה כ-JSON מובנה.`;
}

export function buildEmployerDNAUserMessage(
  responses: Record<string, unknown>
): string {
  return `תשובות השאלון של המעסיק:
${JSON.stringify(responses, null, 2)}

נתח את התשובות וצור פרופיל DNA מקיף.`;
}

export function getEmployerDNAContext(profile: IEmployerProfile): string {
  if (!profile.isComplete) return "";

  return `הקשר DNA מעסיק:
סגנון ניהול: ${profile.managementStyle || "לא ידוע"}
סגנון תקשורת: ${profile.communicationStyle || "לא ידוע"}
ערכי תרבות: ${JSON.stringify(profile.culturePriorities || {})}
תכונות אידיאליות: ${JSON.stringify(profile.idealEmployeeTraits || [])}
דגלים אדומים: ${JSON.stringify(profile.redFlagTraits || [])}
דפוסי עבודה: ${JSON.stringify(profile.workPatterns || {})}
ערכים: ${JSON.stringify(profile.valuesProfile || {})}
Deal Breakers: ${JSON.stringify(profile.dealBreakers || [])}

קריטי: אם המועמד מציג תכונות שסותרות את ה-deal-breakers של המעסיק, חובה:
1. לסמן כחוסר התאמה תרבותית עם severity "critical"
2. להוריד את ציון הקריטריון הרלוונטי ב-30 נקודות לפחות
3. לכלול הודעת התראה ברורה בעברית`;
}
