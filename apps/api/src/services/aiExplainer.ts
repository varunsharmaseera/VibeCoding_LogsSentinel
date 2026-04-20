import type { RawLog } from "@clarity/shared";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

function fallbackExplanation(log: RawLog, firstFailure?: RawLog) {
  const shortError = log.message.length > 140 ? `${log.message.slice(0, 137)}...` : log.message;
  const levelLabel = log.level.toUpperCase() === "WARN" ? "warning" : "error";

  return {
    pmFriendlyMeaning: `A ${levelLabel} occurred: ${shortError}`,
    potentialRootCause: firstFailure
      ? `Likely triggered by earlier event: ${firstFailure.message.slice(0, 110)}`
      : "Unable to determine a clear preceding trigger from the current log window."
  };
}

export async function explainErrorForPm(input: {
  errorLog: RawLog;
  firstFailure?: RawLog;
}): Promise<{ pmFriendlyMeaning: string; potentialRootCause: string }> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return fallbackExplanation(input.errorLog, input.firstFailure);
  }

  const prompt = [
    "You are GPT-5.3-Codex, an incident explainer for product managers.",
    "Explain the incident in plain English with no deep technical jargon.",
    "Return JSON with keys: pmFriendlyMeaning, potentialRootCause.",
    `Error log: ${JSON.stringify(input.errorLog)}`,
    `First failure candidate: ${JSON.stringify(input.firstFailure ?? null)}`
  ].join("\n");

  try {
    const response = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      return fallbackExplanation(input.errorLog, input.firstFailure);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = payload.choices?.[0]?.message?.content;
    if (!text) {
      return fallbackExplanation(input.errorLog, input.firstFailure);
    }

    const parsed = JSON.parse(text) as {
      pmFriendlyMeaning?: string;
      potentialRootCause?: string;
    };

    if (!parsed.pmFriendlyMeaning || !parsed.potentialRootCause) {
      return fallbackExplanation(input.errorLog, input.firstFailure);
    }

    return {
      pmFriendlyMeaning: parsed.pmFriendlyMeaning,
      potentialRootCause: parsed.potentialRootCause
    };
  } catch {
    return fallbackExplanation(input.errorLog, input.firstFailure);
  }
}
