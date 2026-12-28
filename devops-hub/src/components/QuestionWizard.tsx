"use client";

import { useEffect, useMemo, useState } from "react";
import { QUESTIONS, shouldShowQuestion } from "@/lib/questions";
import type { Answers } from "@/lib/types";

interface QuestionWizardProps {
    onComplete: (answers: Answers) => void;
}

const STORAGE_KEY = "devops-hub:wizard-state";

interface StoredState {
    stepIndex: number;
    answers: Answers;
}

function loadStoredState(): StoredState | null {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && typeof parsed.stepIndex === "number" && typeof parsed.answers === "object") {
            return parsed as StoredState;
        }
    } catch {
        // Ignore: private browsing, corrupted value, etc. - just start fresh.
    }
    return null;
}

export default function QuestionWizard({ onComplete }: QuestionWizardProps) {
    const [stepIndex, setStepIndex] = useState(0);
    const [answers, setAnswers] = useState<Answers>({});
    const [restored, setRestored] = useState(false);

    useEffect(() => {
        const stored = loadStoredState();
        if (stored) {
            setAnswers(stored.answers);
            setStepIndex(stored.stepIndex);
        }
        setRestored(true);
    }, []);

    useEffect(() => {
        if (!restored) return;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ stepIndex, answers }));
        } catch {
            // Ignore storage failures - progress just won't survive a refresh.
        }
    }, [stepIndex, answers, restored]);

    const visibleQuestions = useMemo(
        () => QUESTIONS.filter((q) => shouldShowQuestion(q, answers)),
        [answers]
    );
    const clampedIndex = Math.min(stepIndex, visibleQuestions.length - 1);
    const question = visibleQuestions[clampedIndex];

    const isLast = clampedIndex === visibleQuestions.length - 1;
    const currentValue = answers[question.id];

    const canProceed = question.type === "text"
        ? true
        : question.type === "multi"
            ? Array.isArray(currentValue) && currentValue.length > 0
            : typeof currentValue === "string" && currentValue.length > 0;

    function selectSingle(value: string) {
        setAnswers((prev) => ({ ...prev, [question.id]: value }));
    }

    function toggleMulti(value: string) {
        setAnswers((prev) => {
            const existing = Array.isArray(prev[question.id]) ? (prev[question.id] as string[]) : [];
            const next = existing.includes(value)
                ? existing.filter((v) => v !== value)
                : [...existing, value];
            return { ...prev, [question.id]: next };
        });
    }

    function setText(value: string) {
        setAnswers((prev) => ({ ...prev, [question.id]: value }));
    }

    function next() {
        if (isLast) {
            try {
                window.localStorage.removeItem(STORAGE_KEY);
            } catch {
                // Not critical - a stale draft just lingers until overwritten.
            }
            onComplete(answers);
        } else {
            setStepIndex(clampedIndex + 1);
        }
    }

    function back() {
        setStepIndex(Math.max(0, clampedIndex - 1));
    }

    if (!restored) return null;

    return (
        <div className="terminal">
            <div className="terminal-titlebar">
                <div className="terminal-dots">
                    <span /><span /><span />
                </div>
                <span className="path">devops-hub — project-wizard — [{question.domain}]</span>
            </div>

            <div className="terminal-body">
                <div className="prompt-line">
                    $ devops-hub init --step {clampedIndex + 1}/{visibleQuestions.length}
                    <span className="caret" />
                </div>

                <div className="step-label">
                    <span>שאלה {clampedIndex + 1} מתוך {visibleQuestions.length}</span>
                    <span className="domain-tag">{question.domain}</span>
                </div>
                <h2>{question.text}</h2>
                {question.helpText && <p style={{ color: "var(--muted)", fontSize: 14 }}>{question.helpText}</p>}

                {question.type === "text" ? (
                    <input
                        type="text"
                        placeholder={question.placeholder}
                        value={(currentValue as string) ?? ""}
                        onChange={(e) => setText(e.target.value)}
                    />
                ) : (
                    <div className="options">
                        {question.options?.map((option) => {
                            const selected = question.type === "multi"
                                ? Array.isArray(currentValue) && currentValue.includes(option.value)
                                : currentValue === option.value;
                            return (
                                <div
                                    key={option.value}
                                    className={`option${selected ? " selected" : ""}`}
                                    onClick={() => (question.type === "multi" ? toggleMulti(option.value) : selectSingle(option.value))}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            question.type === "multi" ? toggleMulti(option.value) : selectSingle(option.value);
                                        }
                                    }}
                                >
                                    <span className="marker">{selected ? "❯" : "·"}</span>
                                    <span>{option.label}</span>
                                </div>
                            );
                        })}
                    </div>
                )}

                <div className="pipeline">
                    {visibleQuestions.map((q, i) => (
                        <div key={q.id} style={{ display: "flex", alignItems: "center", flex: i < visibleQuestions.length - 1 ? 1 : undefined }}>
                            <div className={`node${i < clampedIndex ? " done" : i === clampedIndex ? " active" : ""}`} />
                            {i < visibleQuestions.length - 1 && <div className={`wire${i < clampedIndex ? " done" : ""}`} />}
                        </div>
                    ))}
                </div>

                <div className="actions">
                    <button className="secondary" onClick={back} disabled={clampedIndex === 0}>
                        ‹ הקודם
                    </button>
                    <button className="primary" onClick={next} disabled={!canProceed}>
                        {isLast ? "הרץ pipeline ▸" : "הבא ›"}
                    </button>
                </div>
            </div>
        </div>
    );
}
