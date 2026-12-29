import { getArray, getString, labelFor } from "../answers";
import type { Answers, ProjectPlan, ScaffoldFile } from "../types";

/**
 * The Scaffold Agent turns answers + the project plan into concrete files.
 * File content (YAML/Dockerfile/HCL syntax) needs to stay valid, so this
 * agent is template-driven rather than free-form LLM generation - the
 * templates are assembled from the same answers the Planner Agent used.
 */
export function scaffoldProject(answers: Answers, plan: ProjectPlan): ScaffoldFile[] {
    const projectName = getString(answers, "project_name") || "my-project";
    const containerization = getString(answers, "containerization");
    const iacTool = getString(answers, "iac_tool");
    const ciCdTool = getString(answers, "ci_cd_tool");
    const cloud = getString(answers, "cloud_provider");
    const environments = getString(answers, "environments");
    const database = getString(answers, "database");
    const networking = getArray(answers, "networking");
    const testingStrategy = getArray(answers, "testing_strategy");
    const backupStrategy = getString(answers, "backup_strategy");

    const files: ScaffoldFile[] = [];

    files.push({
        path: "README.md",
        description: "תיעוד ראשוני של הפרויקט, נוצר על ידי DevOps Hub",
        content: buildReadme(projectName, plan)
    });

    files.push({
        path: ".env.example",
        description: "תבנית משתני סביבה",
        content: buildEnvExample(cloud, database)
    });

    if (containerization === "docker_only" || containerization === "kubernetes") {
        files.push({
            path: "Dockerfile",
            description: "בניית קונטיינר לאפליקציה",
            content: buildDockerfile()
        });
        files.push({
            path: "docker-compose.yml",
            description: "הרצה מקומית עם docker compose",
            content: buildDockerCompose(projectName, database)
        });
    }

    if (containerization === "kubernetes") {
        files.push({
            path: "k8s/deployment.yaml",
            description: "Deployment + Service בסיסיים ל-Kubernetes",
            content: buildK8sManifest(projectName)
        });

        if (networking.some((n) => n === "load_balancer" || n === "api_gateway" || n === "cdn")) {
            files.push({
                path: "k8s/ingress.yaml",
                description: "Ingress/Load Balancer בסיסי לחשיפת השירות",
                content: buildK8sIngress(projectName)
            });
        }
    }

    if (iacTool === "terraform") {
        files.push({
            path: "infra/main.tf",
            description: "שלד Terraform לתשתית",
            content: buildTerraformSkeleton(projectName, cloud)
        });
    }

    const ciFile = buildCiPipeline(ciCdTool, projectName, environments, containerization);
    if (ciFile) files.push(ciFile);

    if (testingStrategy.length > 0 && !testingStrategy.includes("none")) {
        files.push({
            path: "docs/TESTING.md",
            description: "אסטרטגיית הבדיקות שנבחרה ושלבי יישום",
            content: buildTestingDoc(testingStrategy)
        });
    }

    if (database !== "none" && database && backupStrategy && backupStrategy !== "none_yet") {
        files.push({
            path: "docs/disaster-recovery.md",
            description: "תוכנית גיבוי והתאוששות מאסון (DR) למאגר הנתונים",
            content: buildDrDoc(labelFor("database", database), backupStrategy)
        });
    }

    return files;
}

function buildReadme(projectName: string, plan: ProjectPlan): string {
    return `# ${projectName}

${plan.summary}

## סטאק מומלץ

${plan.recommendedStack.map((s) => `- ${s}`).join("\n")}

## אבני דרך

${plan.milestones.map((m, i) => `${i + 1}. ${m}`).join("\n")}

---
נוצר אוטומטית על ידי DevOps Hub.
`;
}

function buildEnvExample(cloud: string, database: string): string {
    const cloudVars: Record<string, string> = {
        aws: "AWS_ACCESS_KEY_ID=\nAWS_SECRET_ACCESS_KEY=\nAWS_REGION=",
        gcp: "GOOGLE_APPLICATION_CREDENTIALS=\nGCP_PROJECT_ID=",
        azure: "AZURE_CLIENT_ID=\nAZURE_CLIENT_SECRET=\nAZURE_TENANT_ID=",
        on_prem: "# הגדירו כאן משתני חיבור לתשתית ה-on-prem",
        none: "# הגדירו כאן משתני סביבה לפי הצורך"
    };

    const databaseVars: Record<string, string> = {
        postgresql: "DATABASE_URL=postgresql://user:password@localhost:5432/app",
        mysql: "DATABASE_URL=mysql://user:password@localhost:3306/app",
        mongodb: "DATABASE_URL=mongodb://user:password@localhost:27017/app",
        managed_cloud_db: "DATABASE_URL=# כתובת החיבור לשירות המנוהל של ספק הענן",
        redis_only: "REDIS_URL=redis://localhost:6379"
    };

    const dbSection = databaseVars[database];

    return `NODE_ENV=development
PORT=3000

${cloudVars[cloud] ?? cloudVars.none}
${dbSection ? `\n${dbSection}` : ""}
`;
}

function buildDockerfile(): string {
    return `FROM node:20-alpine AS base
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 3000
CMD ["npm", "start"]
`;
}

function buildDockerCompose(projectName: string, database: string): string {
    const dbServices: Record<string, string> = {
        postgresql: `\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_DB: app\n      POSTGRES_USER: user\n      POSTGRES_PASSWORD: password\n    ports:\n      - "5432:5432"\n    volumes:\n      - db_data:/var/lib/postgresql/data`,
        mysql: `\n  db:\n    image: mysql:8\n    environment:\n      MYSQL_DATABASE: app\n      MYSQL_USER: user\n      MYSQL_PASSWORD: password\n      MYSQL_ROOT_PASSWORD: rootpassword\n    ports:\n      - "3306:3306"\n    volumes:\n      - db_data:/var/lib/mysql`,
        mongodb: `\n  db:\n    image: mongo:7\n    environment:\n      MONGO_INITDB_ROOT_USERNAME: user\n      MONGO_INITDB_ROOT_PASSWORD: password\n    ports:\n      - "27017:27017"\n    volumes:\n      - db_data:/data/db`,
        redis_only: `\n  db:\n    image: redis:7-alpine\n    ports:\n      - "6379:6379"`
    };

    const dbService = dbServices[database];

    return `services:
  ${projectName}:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env
${dbService ?? ""}
${dbService ? `\nvolumes:\n  db_data:\n` : ""}`;
}

function buildK8sManifest(projectName: string): string {
    return `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${projectName}
spec:
  replicas: 2
  selector:
    matchLabels:
      app: ${projectName}
  template:
    metadata:
      labels:
        app: ${projectName}
    spec:
      containers:
        - name: ${projectName}
          image: ${projectName}:latest
          ports:
            - containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: ${projectName}
spec:
  selector:
    app: ${projectName}
  ports:
    - port: 80
      targetPort: 3000
`;
}

function buildK8sIngress(projectName: string): string {
    return `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${projectName}
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  rules:
    - host: ${projectName}.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: ${projectName}
                port:
                  number: 80
`;
}

function buildTestingDoc(testingStrategy: string[]): string {
    const sections: Record<string, string> = {
        unit_tests: "## בדיקות יחידה (Unit)\nבדקו כל פונקציה/מחלקה בבידוד. הריצו אותן כחלק מכל commit ב-CI (step `npm test` כבר כלול ב-pipeline שנוצר).",
        integration_tests: "## בדיקות אינטגרציה\nבדקו את האינטראקציה בין רכיבים (API מול מאגר הנתונים, שירותים מול שירותים). הריצו מול סביבת test ייעודית, לא production.",
        e2e_tests: "## בדיקות קצה-לקצה (E2E)\nבדקו תרחישי משתמש מלאים מקצה לקצה (לדוגמה עם Playwright/Cypress). הריצו בסביבת staging לפני פריסה ל-production.",
        performance_tests: "## בדיקות עומס/ביצועים\nהריצו load testing (לדוגמה עם k6/Gatling) לפני כל שינוי משמעותי בקנה המידה, ולפני פריסות גדולות.",
        security_scanning: "## סריקת אבטחה אוטומטית (SAST/SCA)\nשלבו סריקת קוד סטטית ותלויות (לדוגמה Snyk/Trivy/CodeQL) כ-step ב-CI, וחסמו merge על ממצאים קריטיים."
    };

    const chosen = testingStrategy.filter((t) => sections[t]).map((t) => sections[t]);

    return `# אסטרטגיית בדיקות

${chosen.join("\n\n")}

---
נוצר אוטומטית על ידי DevOps Hub.
`;
}

function buildDrDoc(database: string, backupStrategy: string): string {
    const backupSections: Record<string, string> = {
        automated_daily: "גיבויים אוטומטיים יומיים (snapshot) עם שמירה של 7-30 ימים אחורה, לבדיקה תקופתית של תקינות השחזור.",
        multi_region_replication: "רפליקציה סינכרונית/א-סינכרונית בין אזורים (multi-region), עם failover אוטומטי או מבוקר למקרה של תקלה באזור הראשי.",
        manual: "גיבויים ידניים - מומלץ לעבור בהקדם לגיבוי אוטומטי מתוזמן כדי להימנע מאובדן מידע בין גיבויים."
    };

    return `# תוכנית גיבוי והתאוששות מאסון (DR)

**מאגר נתונים:** ${database}

**אסטרטגיית גיבוי:** ${backupSections[backupStrategy] ?? backupStrategy}

## שלבים מומלצים

1. הגדירו תזמון גיבויים אוטומטי (לא ידני) לפני מעבר ל-production.
2. בדקו שחזור מגיבוי (restore drill) לפחות פעם ברבעון - גיבוי שלא נבדק הוא לא גיבוי.
3. תעדו יעד RPO (כמה מידע מותר לאבד) ו-RTO (כמה זמן מותר להיות למטה) באופן מפורש.
4. ודאו שהגיבויים עצמם מוצפנים ומאוחסנים במיקום נפרד מהמאגר החי.

---
נוצר אוטומטית על ידי DevOps Hub.
`;
}

function buildTerraformSkeleton(projectName: string, cloud: string): string {
    const providerBlock: Record<string, string> = {
        aws: `provider "aws" {\n  region = var.region\n}\n\nvariable "region" {\n  default = "us-east-1"\n}`,
        gcp: `provider "google" {\n  project = var.project_id\n  region  = var.region\n}\n\nvariable "project_id" {}\nvariable "region" {\n  default = "us-central1"\n}`,
        azure: `provider "azurerm" {\n  features {}\n}`,
        on_prem: `# הגדירו כאן provider מותאם לתשתית ה-on-prem שלכם`,
        none: `# בחרו provider בהמשך`
    };

    return `terraform {
  required_version = ">= 1.5.0"
}

${providerBlock[cloud] ?? providerBlock.none}

# TODO: הוסיפו כאן את משאבי התשתית עבור ${projectName}
`;
}

function buildCiPipeline(
    ciCdTool: string,
    projectName: string,
    environments: string,
    containerization: string
): ScaffoldFile | null {
    const deployStages = environments === "dev_staging_prod"
        ? ["dev", "staging", "production"]
        : environments === "dev_prod"
            ? ["dev", "production"]
            : ["production"];

    if (ciCdTool === "github_actions") {
        return {
            path: ".github/workflows/ci.yml",
            description: "GitHub Actions pipeline: build, test ופריסה",
            content: `name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm test
${containerization !== "none" ? `      - name: Build container image\n        run: docker build -t ${projectName}:${"$"}{{ github.sha }} .\n` : ""}
${deployStages.map((stage) => `  deploy-${stage}:\n    needs: build-and-test\n    runs-on: ubuntu-latest\n    environment: ${stage}\n    steps:\n      - run: echo "Deploying ${projectName} to ${stage}"\n`).join("\n")}`
        };
    }

    if (ciCdTool === "gitlab_ci") {
        return {
            path: ".gitlab-ci.yml",
            description: "GitLab CI pipeline",
            content: `stages:
  - build
  - test
${deployStages.map((s) => `  - deploy-${s}`).join("\n")}

build:
  stage: build
  script:
    - npm ci

test:
  stage: test
  script:
    - npm test

${deployStages.map((stage) => `deploy-${stage}:\n  stage: deploy-${stage}\n  script:\n    - echo "Deploying ${projectName} to ${stage}"\n  environment: ${stage}\n`).join("\n")}`
        };
    }

    if (ciCdTool === "jenkins") {
        return {
            path: "Jenkinsfile",
            description: "Jenkins pipeline",
            content: `pipeline {
    agent any
    stages {
        stage('Build') {
            steps { sh 'npm ci' }
        }
        stage('Test') {
            steps { sh 'npm test' }
        }
${deployStages.map((stage) => `        stage('Deploy ${stage}') {\n            steps { sh 'echo Deploying ${projectName} to ${stage}' }\n        }`).join("\n")}
    }
}
`
        };
    }

    if (ciCdTool === "azure_pipelines") {
        return {
            path: "azure-pipelines.yml",
            description: "Azure Pipelines definition",
            content: `trigger:
  - main

pool:
  vmImage: ubuntu-latest

steps:
  - task: NodeTool@0
    inputs:
      versionSpec: '20.x'
  - script: npm ci
  - script: npm test
${deployStages.map((stage) => `  - script: echo "Deploying ${projectName} to ${stage}"`).join("\n")}
`
        };
    }

    if (ciCdTool === "circleci") {
        return {
            path: ".circleci/config.yml",
            description: "CircleCI pipeline",
            content: `version: 2.1

jobs:
  build-and-test:
    docker:
      - image: cimg/node:20.0
    steps:
      - checkout
      - run: npm ci
      - run: npm test

workflows:
  build-test-deploy:
    jobs:
      - build-and-test
`
        };
    }

    return null;
}
