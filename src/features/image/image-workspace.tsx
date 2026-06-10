"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { LoadingInline } from "@/components/ui/loading-inline";
import { QuestionComposer } from "@/components/ui/question-composer";
import { apiRequest } from "@/lib/api-client";
import type { AskImageResponse, ChatTurn } from "@/lib/contracts";
import { createSessionId } from "@/lib/session";

export function ImageWorkspace() {
  const [sessionId, setSessionId] = useState(() => createSessionId("image"));
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const askMutation = useMutation({
    mutationFn: async (askedQuestion: string) => {
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        formData.append("question", askedQuestion);
        formData.append("sessionId", sessionId);
        formData.append("history", JSON.stringify(turns));

        return apiRequest<AskImageResponse>("/api/images/questions", {
          method: "POST",
          body: formData,
        });
      }

      return apiRequest<AskImageResponse>("/api/images/questions", {
        method: "POST",
        body: JSON.stringify({
          history: turns,
          imageUrl,
          question: askedQuestion,
          sessionId,
        }),
      });
    },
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

  const imagePreviewSource = imagePreviewUrl || imageUrl;

  function chooseImageFile(nextImageFile: File | null) {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImageFile(nextImageFile);
    setImageUrl("");
    setImagePreviewUrl(nextImageFile ? URL.createObjectURL(nextImageFile) : "");
    setFormError("");
  }

  function updateImageUrl(nextImageUrl: string) {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImageFile(null);
    setImagePreviewUrl("");
    setImageUrl(nextImageUrl);
    setFormError("");
  }

  function askQuestion() {
    const askedQuestion = question.trim();

    if (!imageFile && !imageUrl.trim()) {
      setFormError("Add an image URL or choose an image file.");
      return;
    }

    if (!askedQuestion) {
      setFormError("Ask a question about the image.");
      return;
    }

    setFormError("");
    setQuestion("");
    askMutation.mutate(askedQuestion);
  }

  function clearChat() {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImageUrl("");
    setImageFile(null);
    setImagePreviewUrl("");
    setQuestion("");
    setTurns([]);
    setFormError("");
    setSessionId(createSessionId("image"));
    askMutation.reset();
  }

  return (
    <>
      <header className="view-header">
        <p className="eyebrow">Image</p>
        <h1>Ask about an image</h1>
        <p>Use an image URL or choose a file from disk.</p>
      </header>

      <article className="workspace-grid">
        <section className="tool-panel source-panel">
          <div className="field">
            <label htmlFor="image-url" className="field-label">
              Image URL
            </label>
            <input
              id="image-url"
              type="url"
              value={imageUrl}
              className="field-control"
              placeholder="https://example.com/image.jpg"
              onChange={(event) => updateImageUrl(event.target.value)}
            />
          </div>

          <div className="divider">or</div>

          <div className="stack-section">
            <label htmlFor="image-file" className="field-label">
              Image file
            </label>
            <input
              id="image-file"
              type="file"
              accept="image/*"
              className="file-input"
              onChange={(event) => chooseImageFile(event.target.files?.[0] ?? null)}
            />
            {imageFile ? <p className="selected-file">{imageFile.name}</p> : null}
          </div>

          {imagePreviewSource ? (
            <figure className="image-preview">
              <img src={imagePreviewSource} alt="Selected source" />
            </figure>
          ) : null}
        </section>

        <section className="tool-panel assistant-panel">
          <QuestionComposer
            inputId="image-question"
            value={question}
            placeholder="Ask about the image"
            disabled={askMutation.isPending}
            onChange={setQuestion}
            onSubmit={askQuestion}
          />
          {formError ? <p className="form-error">{formError}</p> : null}
          {askMutation.error ? <p className="form-error">{askMutation.error.message}</p> : null}
          {turns.map((chat, index) => (
            <div key={chat.id} className="chat-turn">
              <p className="question-copy">
                Question {index + 1}: {chat.question}
              </p>
              <p className="answer-panel">{chat.answer}</p>
              {chat.provider ? <p className="meta-copy">Provider: {chat.provider}</p> : null}
            </div>
          ))}
          {askMutation.isPending ? <LoadingInline label="Loading" /> : null}
          <div className="page-actions">
            <button type="button" onClick={clearChat} className="button button-secondary">
              Clear
            </button>
          </div>
        </section>
      </article>
    </>
  );
}
