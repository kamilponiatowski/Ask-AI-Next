"use client";

import type { FormEvent } from "react";

type QuestionComposerProps = {
  disabled?: boolean;
  inputId: string;
  label?: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  value: string;
};

export function QuestionComposer({
  disabled = false,
  inputId,
  label = "Question",
  onChange,
  onSubmit,
  placeholder,
  value,
}: QuestionComposerProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!disabled) {
      onSubmit();
    }
  }

  return (
    <form className="question-stack" onSubmit={handleSubmit}>
      <label htmlFor={inputId} className="field-label">
        {label}
      </label>
      <div className="question-composer">
        <input
          id={inputId}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          className="question-input"
          onChange={(event) => onChange(event.target.value)}
        />
        <button type="submit" className="button button-primary" disabled={disabled}>
          Ask
        </button>
      </div>
    </form>
  );
}
