export const demoCultureQuotes = [
  {
    work: "The Matrix",
    speaker: "Morpheus",
    quote: "There is a difference between knowing the path and walking the path.",
    message:
      "This quote is useful for questions about agency, practice, and the distance between theory and lived experience.",
  },
  {
    work: "Arrival",
    speaker: "Louise Banks",
    quote: "Language is the first weapon drawn in a conflict.",
    message:
      "This quote is useful for questions about communication, framing, and how interpretation changes decisions.",
  },
  {
    work: "Dune",
    speaker: "Paul Atreides",
    quote: "Fear is the mind-killer.",
    message:
      "This quote is useful for questions about focus, pressure, and the discipline of acting under uncertainty.",
  },
  {
    work: "The Lord of the Rings",
    speaker: "Gandalf",
    quote: "All we have to decide is what to do with the time that is given us.",
    message:
      "This quote is useful for questions about responsibility, limits, and practical hope.",
  },
] as const;

export function formatDemoQuote(demoQuote: (typeof demoCultureQuotes)[number]) {
  return `Work: ${demoQuote.work}
Speaker: ${demoQuote.speaker}
Quote: "${demoQuote.quote}"

Message:
${demoQuote.message}`;
}
