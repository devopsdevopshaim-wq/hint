import type { Answers, Question } from "./types";

/**
 * The DevOps knowledge questionnaire. Answers to these questions feed the
 * agent pipeline (see src/lib/agents) that produces a project plan, a file
 * scaffold, and an n8n automation workflow.
 */
export const QUESTIONS: Question[] = [
    {
        id: "project_type",
        domain: "project",
        text: "מה אופי הפרויקט שאתם רוצים להקים?",
        type: "single",
        options: [
            { value: "web_app", label: "אפליקציית ווב / API" },
            { value: "microservices", label: "מערכת מיקרו-שירותים" },
            { value: "data_pipeline", label: "צנרת נתונים / ETL" },
            { value: "ml_service", label: "שירות ML / AI" },
            { value: "internal_tool", label: "כלי פנימי / אוטומציה" }
        ]
    },
    {
        id: "team_size",
        domain: "project",
        text: "מה גודל הצוות שיעבוד על הפרויקט?",
        type: "single",
        options: [
            { value: "solo", label: "מפתח/ת יחיד/ה" },
            { value: "small", label: "צוות קטן (2-5)" },
            { value: "medium", label: "צוות בינוני (6-15)" },
            { value: "large", label: "ארגון גדול (15+)" }
        ]
    },
    {
        id: "cloud_provider",
        domain: "infrastructure",
        text: "באיזה ספק ענן (או תשתית) תרצו להשתמש?",
        type: "single",
        options: [
            { value: "aws", label: "AWS" },
            { value: "gcp", label: "Google Cloud" },
            { value: "azure", label: "Azure" },
            { value: "on_prem", label: "On-Premise / self-hosted" },
            { value: "none", label: "עדיין לא ידוע" }
        ]
    },
    {
        id: "containerization",
        domain: "infrastructure",
        text: "האם תרצו לעבוד עם קונטיינרים?",
        type: "single",
        options: [
            { value: "docker_only", label: "Docker בלבד" },
            { value: "kubernetes", label: "Docker + Kubernetes" },
            { value: "serverless", label: "Serverless (ללא קונטיינרים)" },
            { value: "none", label: "לא נדרש" }
        ]
    },
    {
        id: "iac_tool",
        domain: "infrastructure",
        text: "איזה כלי Infrastructure as Code מעדיפים?",
        type: "single",
        options: [
            { value: "terraform", label: "Terraform" },
            { value: "pulumi", label: "Pulumi" },
            { value: "cloudformation", label: "AWS CloudFormation" },
            { value: "none", label: "ללא IaC כרגע" }
        ]
    },
    {
        id: "networking",
        domain: "networking",
        text: "אילו רכיבי רשת ותקשורת נדרשים לפרויקט?",
        helpText: "אפשר לבחור כמה. זה קובע אילו קבצי רשת ייווצרו עבורכם.",
        type: "multi",
        options: [
            { value: "load_balancer", label: "Load Balancer" },
            { value: "api_gateway", label: "API Gateway" },
            { value: "cdn", label: "CDN" },
            { value: "service_mesh", label: "Service Mesh (כמו Istio/Linkerd)" },
            { value: "vpn", label: "VPN / רשת פרטית" },
            { value: "none", label: "לא נדרש כרגע" }
        ]
    },
    {
        id: "virtualization",
        domain: "virtualization",
        text: "איזו פלטפורמת וירטואליזציה משמשת בתשתית ה-on-premise שלכם?",
        helpText: "שאלה זו מופיעה כי בחרתם On-Premise כתשתית.",
        type: "single",
        options: [
            { value: "vmware", label: "VMware vSphere" },
            { value: "hyperv", label: "Microsoft Hyper-V" },
            { value: "kvm_proxmox", label: "KVM / Proxmox" },
            { value: "bare_metal", label: "Bare Metal (ללא וירטואליזציה)" },
            { value: "undecided", label: "עדיין לא הוחלט" }
        ]
    },
    {
        id: "source_control",
        domain: "cicd",
        text: "היכן מתארח קוד המקור?",
        type: "single",
        options: [
            { value: "github", label: "GitHub" },
            { value: "gitlab", label: "GitLab" },
            { value: "bitbucket", label: "Bitbucket" },
            { value: "azure_devops", label: "Azure DevOps" }
        ]
    },
    {
        id: "ci_cd_tool",
        domain: "cicd",
        text: "איזה כלי CI/CD תרצו להשתמש בו?",
        type: "single",
        options: [
            { value: "github_actions", label: "GitHub Actions" },
            { value: "gitlab_ci", label: "GitLab CI" },
            { value: "jenkins", label: "Jenkins" },
            { value: "azure_pipelines", label: "Azure Pipelines" },
            { value: "circleci", label: "CircleCI" }
        ]
    },
    {
        id: "environments",
        domain: "cicd",
        text: "כמה סביבות פריסה יש לכם?",
        type: "single",
        options: [
            { value: "single", label: "סביבה אחת בלבד" },
            { value: "dev_prod", label: "Dev + Production" },
            { value: "dev_staging_prod", label: "Dev + Staging + Production" }
        ]
    },
    {
        id: "testing_strategy",
        domain: "quality",
        text: "אילו רמות בדיקה (testing) תרצו לשלב ב-pipeline?",
        type: "multi",
        options: [
            { value: "unit_tests", label: "בדיקות יחידה (Unit)" },
            { value: "integration_tests", label: "בדיקות אינטגרציה" },
            { value: "e2e_tests", label: "בדיקות קצה-לקצה (E2E)" },
            { value: "performance_tests", label: "בדיקות עומס/ביצועים" },
            { value: "security_scanning", label: "סריקת אבטחה אוטומטית (SAST/SCA)" },
            { value: "none", label: "אין עדיין אסטרטגיית בדיקות" }
        ]
    },
    {
        id: "monitoring",
        domain: "observability",
        text: "אילו כלי ניטור/אבחון (Observability) חשובים לכם?",
        type: "multi",
        options: [
            { value: "prometheus_grafana", label: "Prometheus + Grafana" },
            { value: "elk", label: "ELK / OpenSearch" },
            { value: "datadog", label: "Datadog" },
            { value: "cloudwatch", label: "CloudWatch" },
            { value: "none", label: "עדיין לא נדרש" }
        ]
    },
    {
        id: "scaling_needs",
        domain: "performance",
        text: "מה צפי העומס וקנה המידה של המערכת?",
        type: "single",
        options: [
            { value: "low_traffic", label: "עומס נמוך/יציב" },
            { value: "autoscaling", label: "דורש autoscaling דינמי" },
            { value: "high_scale_global", label: "קנה מידה גדול/גלובלי" },
            { value: "unknown", label: "עדיין לא ידוע" }
        ]
    },
    {
        id: "secrets_management",
        domain: "security",
        text: "איך תרצו לנהל סודות (secrets)?",
        type: "single",
        options: [
            { value: "vault", label: "HashiCorp Vault" },
            { value: "cloud_secrets_manager", label: "Secrets Manager של ספק הענן" },
            { value: "doppler", label: "Doppler" },
            { value: "env_files", label: "קבצי .env מנוהלים ידנית" }
        ]
    },
    {
        id: "database",
        domain: "data",
        text: "מהו מאגר הנתונים העיקרי של הפרויקט?",
        type: "single",
        options: [
            { value: "postgresql", label: "PostgreSQL" },
            { value: "mysql", label: "MySQL" },
            { value: "mongodb", label: "MongoDB" },
            { value: "managed_cloud_db", label: "שירות מנוהל של ספק הענן (RDS/Cloud SQL וכו')" },
            { value: "redis_only", label: "Redis / cache בלבד" },
            { value: "none", label: "אין מאגר נתונים" }
        ]
    },
    {
        id: "backup_strategy",
        domain: "data",
        text: "מה אסטרטגיית הגיבוי וההתאוששות מאסון (DR)?",
        helpText: "שאלה זו מופיעה כי ציינתם שיש לכם מאגר נתונים.",
        type: "single",
        options: [
            { value: "automated_daily", label: "גיבויים אוטומטיים יומיים" },
            { value: "multi_region_replication", label: "רפליקציה בין אזורים (multi-region)" },
            { value: "manual", label: "גיבויים ידניים" },
            { value: "none_yet", label: "עדיין אין אסטרטגיה" }
        ]
    },
    {
        id: "ai_ops",
        domain: "ai",
        text: "היכן תרצו לשלב AI / סוכני LLM בתהליך ה-DevOps?",
        type: "multi",
        options: [
            { value: "code_review", label: "סקירת קוד אוטומטית" },
            { value: "incident_triage", label: "מיון וטריאז' תקריות" },
            { value: "chatops", label: "ChatOps (Slack/Teams)" },
            { value: "deploy_approval", label: "אישור פריסות בשיחה" },
            { value: "docs_generation", label: "יצירת תיעוד אוטומטית" },
            { value: "none", label: "לא כרגע" }
        ]
    },
    {
        id: "n8n_automation",
        domain: "automation",
        text: "אילו תהליכים תרצו ש-n8n יאטמט עבורכם?",
        helpText: "הבחירות כאן קובעות אילו nodes ייכללו ב-workflow שייווצר עבורכם.",
        type: "multi",
        options: [
            { value: "ci_notifications", label: "התראות על ריצות CI/CD (הצלחה/כישלון)" },
            { value: "incident_alerts", label: "התראות תקריות (alerts) לצוות" },
            { value: "deploy_approval", label: "אישור פריסה דרך צ'אט" },
            { value: "ticket_creation", label: "פתיחת טיקטים אוטומטית" },
            { value: "scheduled_reports", label: "דוחות תקופתיים מתוזמנים" },
            { value: "none", label: "לא נדרשת אוטומציה כרגע" }
        ]
    },
    {
        id: "notification_channel",
        domain: "automation",
        text: "לאיזה ערוץ יישלחו ההתראות מ-n8n?",
        type: "single",
        options: [
            { value: "slack", label: "Slack" },
            { value: "email", label: "Email" },
            { value: "teams", label: "Microsoft Teams" },
            { value: "webhook", label: "Webhook כללי" }
        ]
    },
    {
        id: "project_name",
        domain: "project",
        text: "איך תרצו לקרוא לפרויקט?",
        type: "text",
        placeholder: "לדוגמה: payments-service"
    }
];

export function getQuestionById(id: string): Question | undefined {
    return QUESTIONS.find((q) => q.id === id);
}

/** n8n_automation values whose generated node needs a notification channel. */
const AUTOMATIONS_NEEDING_CHANNEL = ["ci_notifications", "incident_alerts", "deploy_approval", "scheduled_reports"];

/**
 * Lets the wizard skip questions that don't apply given earlier answers -
 * e.g. there's no point asking which channel to notify if the chosen
 * automations don't send any notifications.
 */
export function shouldShowQuestion(question: Question, answers: Answers): boolean {
    if (question.id === "notification_channel") {
        const automations = Array.isArray(answers.n8n_automation) ? answers.n8n_automation : [];
        return automations.some((a) => AUTOMATIONS_NEEDING_CHANNEL.includes(a));
    }
    if (question.id === "virtualization") {
        return answers.cloud_provider === "on_prem";
    }
    if (question.id === "backup_strategy") {
        return typeof answers.database === "string" && answers.database !== "none" && answers.database.length > 0;
    }
    return true;
}
