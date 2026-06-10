"use client";

import { useMutation } from "@tanstack/react-query";
import { Mic, Square } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LoadingInline } from "@/components/ui/loading-inline";
import { QuestionComposer } from "@/components/ui/question-composer";
import { apiRequest } from "@/lib/api-client";
import type { AskTranscriptResponse, ChatTurn, TranscriptionResponse } from "@/lib/contracts";
import { createSessionId } from "@/lib/session";

type Recording = {
  fileName: string;
  id: string;
  url: string;
};

export function AudioWorkspace() {
  const [sessionId, setSessionId] = useState(() => createSessionId("audio"));
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [transcript, setTranscript] = useState("");
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [formError, setFormError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [recorderError, setRecorderError] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingsRef = useRef<Recording[]>([]);

  const transcribeMutation = useMutation({
    mutationFn: async ({ file, append }: { append: boolean; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await apiRequest<TranscriptionResponse>("/api/audio/transcriptions", {
        method: "POST",
        body: formData,
      });

      return { append, response };
    },
    onSuccess: ({ append, response }) => {
      setTranscript((currentTranscript) =>
        append && currentTranscript
          ? `${currentTranscript}\n\n${response.transcript}`
          : response.transcript,
      );
      setFormError("");
    },
  });

  const askMutation = useMutation({
    mutationFn: async (askedQuestion: string) =>
      apiRequest<AskTranscriptResponse>("/api/audio/questions", {
        method: "POST",
        body: JSON.stringify({
          history: turns,
          question: askedQuestion,
          sessionId,
          transcript,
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

  const canRecordAudio =
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined";

  const formattedRecordingTime = useMemo(() => {
    const minutes = String(Math.floor(recordingSeconds / 60)).padStart(2, "0");
    const seconds = String(recordingSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }, [recordingSeconds]);

  useEffect(() => {
    recordingsRef.current = recordings;
  }, [recordings]);

  useEffect(() => {
    return () => {
      stopRecordingTimer();
      stopMediaTracks();
      recordingsRef.current.forEach((recording) => URL.revokeObjectURL(recording.url));
    };
  }, []);

  function stopRecordingTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function stopMediaTracks() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  function getPreferredRecordingMimeType() {
    const audioMimeTypes = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/ogg;codecs=opus",
      "audio/mp4",
    ];

    return audioMimeTypes.find((mimeType) => MediaRecorder.isTypeSupported(mimeType));
  }

  function getRecordingFileExtension(mimeType: string) {
    if (mimeType.includes("ogg")) {
      return "ogg";
    }

    if (mimeType.includes("mp4")) {
      return "m4a";
    }

    return "webm";
  }

  async function transcribeRecording() {
    const mimeType = recorderRef.current?.mimeType || chunksRef.current[0]?.type || "audio/webm";
    const recordingBlob = new Blob(chunksRef.current, { type: mimeType });

    stopMediaTracks();
    recorderRef.current = null;
    chunksRef.current = [];

    if (!recordingBlob.size) {
      setRecorderError("No audio was captured. Please try again.");
      return;
    }

    const recordingFile = new File(
      [recordingBlob],
      `recording-${Date.now()}.${getRecordingFileExtension(mimeType)}`,
      { type: mimeType },
    );

    const recordingUrl = URL.createObjectURL(recordingFile);
    setRecordings((currentRecordings) => [
      {
        id: `${recordingFile.name}-${Date.now()}`,
        fileName: recordingFile.name,
        url: recordingUrl,
      },
      ...currentRecordings,
    ]);
    transcribeMutation.mutate({ append: true, file: recordingFile });
  }

  async function startRecording() {
    setRecorderError("");

    if (!canRecordAudio) {
      setRecorderError("Audio recording is not supported in this browser.");
      return;
    }

    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      const preferredMimeType = getPreferredRecordingMimeType();
      recorderRef.current = new MediaRecorder(
        streamRef.current,
        preferredMimeType ? { mimeType: preferredMimeType } : undefined,
      );
      chunksRef.current = [];
      recorderRef.current.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      });
      recorderRef.current.addEventListener(
        "error",
        (event) => {
          setRecorderError(event.error?.message || "Recording failed. Please try again.");
          setIsRecording(false);
          stopRecordingTimer();
          stopMediaTracks();
        },
        { once: true },
      );
      recorderRef.current.addEventListener("stop", transcribeRecording, { once: true });
      recorderRef.current.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((currentSeconds) => currentSeconds + 1);
      }, 1000);
    } catch {
      setRecorderError("Microphone access is required to record speech.");
      stopMediaTracks();
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }

    setIsRecording(false);
    stopRecordingTimer();
  }

  function transcribeSelectedFile() {
    if (!audioFile) {
      setFormError("Choose an English audio file before transcribing.");
      return;
    }

    setFormError("");
    transcribeMutation.mutate({ append: false, file: audioFile });
    setAudioFile(null);
  }

  function askQuestion() {
    const askedQuestion = question.trim();

    if (!transcript.trim()) {
      setFormError("Transcribe English speech before asking a question.");
      return;
    }

    if (!askedQuestion) {
      setFormError("Ask a question about the transcript.");
      return;
    }

    setFormError("");
    setQuestion("");
    askMutation.mutate(askedQuestion);
  }

  async function copyTranscript() {
    setCopyStatus("");

    try {
      await navigator.clipboard.writeText(transcript);
      setCopyStatus("Transcript copied.");
    } catch {
      setCopyStatus("Copy failed. Select the transcript and copy it manually.");
    }
  }

  function clearTranscript() {
    setTranscript("");
    setQuestion("");
    setTurns([]);
    setFormError("");
    setCopyStatus("");
    setSessionId(createSessionId("audio"));
  }

  function clearChat() {
    setAudioFile(null);
    clearTranscript();
    setRecorderError("");
    setIsRecording(false);
    setRecordings((currentRecordings) => {
      currentRecordings.forEach((recording) => URL.revokeObjectURL(recording.url));
      return [];
    });
    askMutation.reset();
    transcribeMutation.reset();
  }

  return (
    <>
      <header className="view-header">
        <p className="eyebrow">English speech</p>
        <h1>Ask about speech</h1>
        <p>Record speech or upload an English audio file, then ask about the transcript.</p>
      </header>

      <article className="workspace-grid">
        <section className="tool-panel source-panel">
          <section className="stack-section">
            <div className="section-copy">
              <h2>Record speech</h2>
              <p>Each completed recording is transcribed and appended to the transcript.</p>
            </div>
            <div className="button-row">
              {!isRecording ? (
                <button
                  type="button"
                  className="button button-primary"
                  disabled={transcribeMutation.isPending}
                  onClick={startRecording}
                >
                  <Mic aria-hidden="true" size={18} />
                  {transcript ? "Continue recording" : "Start recording"}
                </button>
              ) : (
                <button type="button" className="button button-danger" onClick={stopRecording}>
                  <Square aria-hidden="true" size={18} />
                  Stop recording
                </button>
              )}
              {transcript ? (
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={isRecording || transcribeMutation.isPending}
                  onClick={clearTranscript}
                >
                  Delete transcript
                </button>
              ) : null}
            </div>
            {isRecording ? (
              <div className="recording-banner" role="status" aria-live="polite">
                <span className="recording-dot" aria-hidden="true" />
                <span>Recording</span>
                <strong>{formattedRecordingTime}</strong>
              </div>
            ) : null}
            {recorderError ? <p className="form-error">{recorderError}</p> : null}
            {recordings.length ? (
              <div className="recording-list">
                {recordings.map((recording, index) => (
                  <article key={recording.id} className="recording-card">
                    <div className="recording-card-header">
                      <p className="field-label">Recording {recordings.length - index}</p>
                      <a href={recording.url} download={recording.fileName} className="button button-ghost">
                        Download audio
                      </a>
                    </div>
                    <audio src={recording.url} controls preload="metadata" />
                  </article>
                ))}
              </div>
            ) : null}
          </section>

          <div className="divider">or</div>

          <section className="stack-section">
            <div className="section-copy">
              <h2>Upload English speech</h2>
              <p>Choose a recording from disk and transcribe it into the same workspace.</p>
            </div>
            <input
              type="file"
              accept="audio/*"
              className="file-input"
              onChange={(event) => setAudioFile(event.target.files?.[0] ?? null)}
            />
            {audioFile ? <p className="selected-file">{audioFile.name}</p> : null}
            <button
              type="button"
              disabled={!audioFile || transcribeMutation.isPending}
              onClick={transcribeSelectedFile}
              className="button button-primary"
            >
              Transcribe file
            </button>
            {transcribeMutation.isPending ? (
              <LoadingInline label="Transcribing English audio" />
            ) : null}
            {transcribeMutation.error ? (
              <p className="form-error">{transcribeMutation.error.message}</p>
            ) : null}
          </section>

          {transcript ? (
            <section className="stack-section">
              <div className="transcript-toolbar">
                <label htmlFor="audio-transcript" className="field-label">
                  Transcript
                </label>
                <button type="button" className="button button-ghost" onClick={copyTranscript}>
                  Copy transcript
                </button>
              </div>
              <textarea
                id="audio-transcript"
                value={transcript}
                rows={8}
                className="field-control transcript-area"
                onChange={(event) => setTranscript(event.target.value)}
              />
              {copyStatus ? (
                <p className="meta-copy" aria-live="polite">
                  {copyStatus}
                </p>
              ) : null}
            </section>
          ) : null}
        </section>

        <section className="tool-panel assistant-panel">
          <QuestionComposer
            inputId="audio-question"
            value={question}
            placeholder="Ask about the transcript"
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
