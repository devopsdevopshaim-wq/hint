"use client";

import { useEffect, useState } from "react";

const STAGES = [
    { label: "planner-agent", detail: "בונה תוכנית פרויקט, ארכיטקטורה ואבני דרך" },
    { label: "scaffold-agent", detail: "מרכיב קבצי Dockerfile, CI/CD ו-IaC" },
    { label: "n8n-workflow-agent", detail: "מגדיר workflow אוטומציה עם nodes ו-connections" }
];

const STAGE_INTERVAL_MS = 900;

export default function AgentPipelineLoader() {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveIndex((i) => Math.min(i + 1, STAGES.length - 1));
        }, STAGE_INTERVAL_MS);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="terminal">
            <div className="terminal-titlebar">
                <div className="terminal-dots"><span /><span /><span /></div>
                <span className="path">devops-hub — running agent pipeline</span>
            </div>
            <div className="terminal-body">
                <div className="prompt-line">
                    $ planner-agent → scaffold-agent → n8n-workflow-agent
                    <span className="caret" />
                </div>

                <div className="agent-stages">
                    {STAGES.map((stage, i) => {
                        const state = i < activeIndex ? "done" : i === activeIndex ? "active" : "pending";
                        return (
                            <div className={`agent-stage ${state}`} key={stage.label}>
                                <span className="agent-stage-icon">
                                    {state === "done" ? "✓" : state === "active" ? "◐" : "·"}
                                </span>
                                <span className="agent-stage-label mono">{stage.label}</span>
                                <span className="agent-stage-detail">{stage.detail}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
