# DevOps Hub

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdevopsdevopshaim-wq%2Fhint&root-directory=devops-hub&project-name=devops-hub&repository-name=devops-hub&env=ANTHROPIC_API_KEY,N8N_BASE_URL,N8N_API_KEY,N8N_EDITOR_URL,GITHUB_TOKEN&envDescription=ANTHROPIC_API_KEY%20and%20GITHUB_TOKEN%20are%20optional.%20N8N_BASE_URL%2FN8N_API_KEY%20are%20needed%20for%20the%20%22Deploy%20to%20n8n%22%20button%20to%20work.&envLink=https%3A%2F%2Fgithub.com%2Fdevopsdevopshaim-wq%2Fhint%2Fblob%2Fmain%2Fdevops-hub%2F.env.example)

לחיצה על הכפתור פותחת ב-Vercel אשף import מוכן מראש: ה-**root directory**
כבר מוגדר ל-`devops-hub` (חשוב! זה מונו-רפו וקוד ה-Next.js לא נמצא בשורש
ה-repo), ומבוקשים ממכם ערכי משתני הסביבה הרלוונטיים לפני הדיפלוי הראשון.
צריך רק חשבון Vercel (מתחברים עם GitHub) ולמלא את `N8N_BASE_URL` /
`N8N_API_KEY` מ-n8n Cloud שלכם - `ANTHROPIC_API_KEY` אופציונלי.

---

מערכת המאגדת ידע DevOps לתוך שאלון אינטראקטיבי בן 20 שאלות (כמה מהן מדולגות
אוטומטית כשלא רלוונטיות) שמכסה את עיקר תחומי ה-DevOps: פרויקט וצוות, תשתית
ענן/on-prem, קונטיינרים ו-IaC, **רשת ותקשורת** (load balancer, API gateway,
CDN, service mesh, VPN), **וירטואליזציה** (VMware/Hyper-V/KVM - מופיע רק
כשבוחרים On-Premise), CI/CD וסביבות, **אסטרטגיית בדיקות** (unit/integration/
E2E/performance/security scanning), ניטור ואבחון, **קנה מידה וביצועים**,
ניהול סודות, **מאגר נתונים וגיבוי/DR**, שילובי AI, ואוטומציית n8n. המשתמש
מקבל בתמורה:

1. **תוכנית פרויקט** - סיכום, סטאק מומלץ, ארכיטקטורה, אבני דרך וסיכונים,
   הכוללת את כל התחומים שנבחרו (רשת, וירטואליזציה, מאגר נתונים וכו').
2. **קבצי סקאפולד** - Dockerfile, קובצי CI/CD, שלד Terraform, K8s Ingress
   (כשנבחרו רכיבי רשת), שירות מאגר נתונים ב-docker-compose, מסמך אסטרטגיית
   בדיקות (`docs/TESTING.md`), ותוכנית DR (`docs/disaster-recovery.md`) -
   הכל מותאם לתשובות שנבחרו.
3. **Workflow ל-n8n** - הגדרת workflow (nodes + connections) לאוטומציה של
   תהליכי ה-DevOps (התראות CI, תקריות, אישורי פריסה, טיקטים, דוחות), עם
   כפתור לפריסה ישירה למופע n8n אמיתי דרך ה-REST API שלו.
4. **repo אמיתי ב-GitHub** - כפתור שיוצר repo חדש תחת החשבון שלכם ודוחף
   אליו את כל קבצי הסקאפולד ישירות, בלי להוריד ולהעלות ידנית.

השאלון עצמו **"חכם"**: שאלות שלא רלוונטיות לתשובות קודמות (למשל "לאיזה ערוץ
יישלחו התראות n8n" כשלא נבחרה שום אוטומציה שדורשת ערוץ) מדולגות אוטומטית.
ההתקדמות נשמרת ב-`localStorage` של הדפדפן, כך שרענון עמוד באמצע השאלון לא
מאפס אתכם להתחלה.

הבנייה מתבצעת על ידי שלושה "סוכנים" (`src/lib/agents`) המתואמים על ידי
אורקסטרטור (`orchestrator.ts`): Planner, Scaffold, ו-n8n Workflow. ה-Planner
משתמש ב-Claude כשמוגדר `ANTHROPIC_API_KEY`, ונופל בחזרה לתבניות דטרמיניסטיות
כשאין מפתח - כך שהאפליקציה עובדת מקצה לקצה גם ללא מפתחות.

## הרצה מקומית

```bash
cd devops-hub
npm install
cp .env.example .env.local   # מלאו ANTHROPIC_API_KEY / N8N_BASE_URL / N8N_API_KEY
npm run dev
```

האפליקציה תעלה על `http://localhost:3000`.

## משתני סביבה

| משתנה | תיאור |
| --- | --- |
| `ANTHROPIC_API_KEY` | מפתח Claude API. אופציונלי - בלעדיו ה-Planner Agent עובד עם תבניות. |
| `N8N_BASE_URL` | כתובת השורש של מופע ה-n8n שלכם (n8n Cloud: `https://your-instance.app.n8n.cloud`). נדרש כדי לפרוס workflow בפועל. |
| `N8N_API_KEY` | מפתח API של n8n (Settings → n8n API → Create an API key). |
| `N8N_EDITOR_URL` | אופציונלי - רק כשכתובת ה-API שונה מהכתובת שנפתחת בדפדפן (רלוונטי בעיקר ל-n8n עצמאי, לא ל-n8n Cloud). ראו `.env.example`. |
| `GITHUB_TOKEN` | אופציונלי - Personal Access Token עם הרשאת `repo`, נדרש כדי שכפתור "צור repo ב-GitHub" יעבוד בפועל. |

## הרצה תמידית עם Docker (מומלץ לפרודקשן)

הפרויקט כולל `Dockerfile` ו-`docker-compose.yml` שמריצים את devops-hub עם
`restart: always`, כך שהוא ימשיך לרוץ גם אחרי reboot של השרת. ברירת המחדל
מתחברת ל-n8n Cloud - כדי להריץ n8n עצמאי במקום זאת ראו את הערת ה-profile
בקובץ ה-compose.

**פריסה על שרת/VPS משלכם (Ubuntu לדוגמה):**

```bash
# על השרת - התקנת Docker (אם עוד לא מותקן)
curl -fsSL https://get.docker.com | sh

# שכפול הפרויקט
git clone https://github.com/devopsdevopshaim-wq/hint.git
cd hint/devops-hub

# הגדרת משתני סביבה
cp .env.example .env
# ערכו את .env: מלאו N8N_BASE_URL + N8N_API_KEY מה-n8n Cloud שלכם,
# ו-ANTHROPIC_API_KEY אם יש לכם

# הרצה תמידית
docker compose up -d --build
```

האתר יעלה על `http://<כתובת-השרת>:3000`. כדי לקבל דומיין וכתובת HTTPS
אמיתית, הציבו מול הקונטיינר reverse proxy כמו Caddy או nginx (Caddy עם
דומיין מקבל HTTPS אוטומטית ללא הגדרה נוספת).

לעדכון אחרי שינויים בקוד: `git pull && docker compose up -d --build`.
לבדיקת לוגים: `docker compose logs -f devops-hub`.

## מבנה הפרויקט

```
src/
  app/
    page.tsx                     # השאלון + תצוגת תוצאות
    api/generate/route.ts        # מריץ את pipeline הסוכנים
    api/n8n/deploy/route.ts      # פורס workflow למופע n8n אמיתי
    api/github/create/route.ts   # יוצר repo חדש ב-GitHub ודוחף את הסקאפולד
  components/
    QuestionWizard.tsx           # שומר התקדמות ב-localStorage, מדלג שאלות לא רלוונטיות
    ResultsView.tsx
    AgentPipelineLoader.tsx      # מסך הטעינה בזמן ריצת הסוכנים
  lib/
    questions.ts                 # קטלוג השאלות + shouldShowQuestion (לוגיקת הדילוג)
    types.ts
    claude.ts                    # עטיפת Anthropic SDK
    n8nClient.ts                 # קליינט REST ל-n8n
    githubClient.ts              # קליינט REST ל-GitHub (יצירת repo + קבצים)
    agents/
      plannerAgent.ts
      scaffoldAgent.ts
      n8nWorkflowAgent.ts
      orchestrator.ts
```

## הרחבות עתידיות

* שמירת היסטוריית שאלונים/תוכניות למשתמש (מסד נתונים, לא רק localStorage).
* עוד סוכנים (למשל Security Agent שסורק את הסקאפולד שנוצר).
* push לריפו GitHub קיים (לא רק יצירת repo חדש).
