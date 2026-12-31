import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Sans_Hebrew, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({
    subsets: ["latin"],
    weight: ["500", "700"],
    variable: "--font-display"
});

const body = IBM_Plex_Sans_Hebrew({
    subsets: ["hebrew", "latin"],
    weight: ["400", "500", "600"],
    variable: "--font-body"
});

const mono = JetBrains_Mono({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    variable: "--font-mono"
});

export const metadata: Metadata = {
    title: "devops-hub",
    description: "שאלון AI שמייצר תוכנית פרויקט, סקאפולד ו-workflow ל-n8n"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="he" dir="rtl" className={`${display.variable} ${body.variable} ${mono.variable}`}>
            <body>
                <div className="topbar">
                    <div className="brand">
                        <svg className="brand-mark" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <path d="M4 16 L10 6 L16 12" stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            <circle cx="4" cy="16" r="2.2" fill="var(--gold)" />
                            <circle cx="10" cy="6" r="2.2" fill="var(--gold-bright)" />
                            <circle cx="16" cy="12" r="2.2" fill="var(--gold)" />
                        </svg>
                        <span>devops-hub</span>
                    </div>
                    <div className="topbar-right">
                        <a
                            className="dash-link"
                            href="https://claude.ai/artifact/KfqXLz6oXDRqL4s2bFaWcE"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <span>דשבורד</span>
                            <span>↗</span>
                        </a>
                        <div className="status-pill">
                            <span className="status-dot" />
                            <span>3 agents ready</span>
                        </div>
                    </div>
                </div>
                {children}
            </body>
        </html>
    );
}
