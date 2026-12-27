export async function gemini(
  key: string,
  instructions: string,
  turns: { role: string; content: string }[],
  context: string,
) {
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
  if (!/^gemini-[a-z0-9.-]+$/.test(model)) throw Error("Invalid Gemini model");
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      model +
      ":generateContent",
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(50000),
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        contents: turns.map(({ role, content }, i) => ({
          role: role === "assistant" ? "model" : "user",
          parts:
            i === turns.length - 1
              ? [{ text: content }, { text: context }]
              : [{ text: content }],
        })),
        generationConfig: { maxOutputTokens: 2048 },
      }),
    },
  );
  if (!response.ok) throw Error("Gemini HTTP " + response.status);
  const candidate = (await response.json()).candidates?.[0];
  if (candidate?.finishReason !== "STOP")
    throw Error("Incomplete Gemini response");
  return candidate.content?.parts
    ?.filter(
      (p: { thought?: boolean; text?: string }) =>
        !p.thought && typeof p.text === "string",
    )
    .map((p: { text: string }) => p.text)
    .join("");
}
