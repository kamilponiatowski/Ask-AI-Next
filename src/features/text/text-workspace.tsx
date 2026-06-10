"use client";

import { useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { LoadingInline } from "@/components/ui/loading-inline";
import { QuestionComposer } from "@/components/ui/question-composer";
import { apiRequest } from "@/lib/api-client";
import type { AskTextResponse, ChatTurn } from "@/lib/contracts";
import { demoCultureQuotes, formatDemoQuote } from "@/lib/demo-culture-quotes";

export function TextWorkspace() {
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [loadedDemoTitle, setLoadedDemoTitle] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [formError, setFormError] = useState("");

  const askMutation = useMutation({
    mutationFn: async (askedQuestion: string) =>
      apiRequest<AskTextResponse>("/api/text/questions", {
        method: "POST",
        body: JSON.stringify({
          question: askedQuestion,
          text,
        }),
      }),
    onSuccess: (data, askedQuestion) => {
      setTurns((currentTurns) => [
        ...currentTurns,
        {
          id: `${Date.now()}-${currentTurns.length}`,
          answer: data.answer,
          provider: data.provider,
          question: askedQuestion,
          usage: data.usage,
        },
      ]);
    },
  });

  const lastUsage = useMemo(() => turns.at(-1)?.usage, [turns]);

  function loadDemoText() {
    const randomDemoQuote =
      demoCultureQuotes[Math.floor(Math.random() * demoCultureQuotes.length)];

    setText(formatDemoQuote(randomDemoQuote));
    setLoadedDemoTitle(randomDemoQuote.work);
    setFormError("");
  }

  function askQuestion() {
    const askedQuestion = question.trim();

    if (!text.trim()) {
      setFormError("Add text to analyze before asking a question.");
      return;
    }

    if (!askedQuestion) {
      setFormError("Ask a question about the text.");
      return;
    }

    setFormError("");
    setQuestion("");
    askMutation.mutate(askedQuestion);
  }

  function clearTextChat() {
    setText("");
    setQuestion("");
    setTurns([]);
    setLoadedDemoTitle("");
    setFormError("");
    askMutation.reset();
  }

  return (
    <>
      <header className="view-header">
        <p className="eyebrow">Written text</p>
        <h1>Ask about a text</h1>
        <p>Paste your own material or load a pop culture quote before asking a question.</p>
      </header>

      <article className="workspace-grid">
        <section className="tool-panel source-panel">
          <div className="panel-heading">
            <div className="section-copy">
              <h2>Source text</h2>
              <p>Use text you can inspect, quote, and question.</p>
            </div>
            <button type="button" className="button button-secondary" onClick={loadDemoText}>
              Load culture quote
            </button>
          </div>
          {loadedDemoTitle ? <p className="selected-file">Loaded: {loadedDemoTitle}</p> : null}
          <label htmlFor="source-text" className="field-label">
            Text to analyze
          </label>
          <textarea
            id="source-text"
            rows={20}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="field-control source-textarea"
          />
        </section>

        <section className="tool-panel assistant-panel">
          <QuestionComposer
            inputId="text-question"
            value={question}
            placeholder="Ask about the text"
            disabled={askMutation.isPending}
            onChange={setQuestion}
            onSubmit={askQuestion}
          />
          {formError ? <p className="form-error">{formError}</p> : null}
          {askMutation.error ? <p className="form-error">{askMutation.error.message}</p> : null}
          {askMutation.isPending ? <LoadingInline label="Loading" /> : null}
          {turns.map((chat, index) => (
            <div key={chat.id} className="chat-turn">
              <p className="question-copy">
                Question {index + 1}: {chat.question}
              </p>
              <div className="answer-panel">{chat.answer}</div>
            </div>
          ))}
          {lastUsage?.totalTokens ? (
            <div className="usage-badge">Last answer usage: {lastUsage.totalTokens} tokens</div>
          ) : null}
          <div className="page-actions">
            <button type="button" onClick={clearTextChat} className="button button-secondary">
              Clear
            </button>
          </div>
        </section>
      </article>
    </>
  );
}
