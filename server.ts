import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;
const MODEL = "gemini-helium";
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json({ limit: "1mb" }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      "AI service is not configured. Please check your GEMINI_API_KEY in Settings > Secrets."
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function getHttpStatus(error: unknown): number {
  if (typeof error === "object" && error !== null) {
    const maybe = error as { status?: unknown; code?: unknown };
    if (typeof maybe.status === "number" && maybe.status >= 400 && maybe.status < 600) {
      return maybe.status;
    }
    if (typeof maybe.code === "number" && maybe.code >= 400 && maybe.code < 600) {
      return maybe.code;
    }
  }
  return 500;
}

function formatApiErrorMessage(error: unknown): string {
  const status = getHttpStatus(error);
  const raw = error instanceof Error ? error.message : String(error);

  if (status === 400 && /API_KEY_INVALID|invalid.*key/i.test(raw)) {
    return "The configured API key appears invalid. Please check Settings > Secrets.";
  }
  if (status === 403 || /PERMISSION_DENIED/i.test(raw)) {
    return "Access denied by the AI service. Please verify your API key in Settings > Secrets.";
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(raw)) {
    return "Request limit reached. Please wait a moment and try again.";
  }
  if (raw.includes("Settings > Secrets")) {
    return raw;
  }
  return "Unable to reach the AI assistant right now. Please try again in a moment.";
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const status = getHttpStatus(error);
      const retryable = status === 429 || status === 503 || status === 502 || status === 504;
      if (!retryable || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

app.post("/api/chat", async (req, res) => {
  try {
    const body = req.body as {
      messages?: unknown;
      businessName?: unknown;
      assistantTone?: unknown;
      language?: unknown;
    };

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: "Please enter a message before sending." });
      return;
    }

    const sanitized: ChatMessageInput[] = body.messages
      .slice(-16)
      .filter(
        (m): m is ChatMessageInput =>
          typeof m === "object" &&
          m !== null &&
          ((m as ChatMessageInput).role === "user" ||
            (m as ChatMessageInput).role === "assistant") &&
          typeof (m as ChatMessageInput).content === "string" &&
          (m as ChatMessageInput).content.trim().length > 0
      )
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 4000),
      }));

    if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== "user") {
      res.status(400).json({ error: "The latest message must be from the user." });
      return;
    }

    const businessName =
      typeof body.businessName === "string" && body.businessName.trim()
        ? body.businessName.trim().slice(0, 80)
        : "VK Commerce Solutions";
    const assistantTone =
      typeof body.assistantTone === "string" && body.assistantTone.trim()
        ? body.assistantTone.trim().slice(0, 40)
        : "Professional";
    const language =
      typeof body.language === "string" && body.language.trim()
        ? body.language.trim().slice(0, 40)
        : "English";

    const priorTurns = sanitized.slice(0, -1);
    const latestMessage = sanitized[sanitized.length - 1].content;

    const promptParts: string[] = [];
    if (priorTurns.length > 0) {
      promptParts.push("Conversation history:");
      for (const turn of priorTurns) {
        promptParts.push(`${turn.role === "user" ? "User" : "Assistant"}: ${turn.content}`);
      }
      promptParts.push("");
    }
    promptParts.push(`Latest User Request:\n${latestMessage}`);

    const systemInstruction = [
      `You are VK AI Business Assistant, a helpful, concise, and practical business operations copilot for ${businessName}.`,
      `Respond in ${language} with a ${assistantTone.toLowerCase()} tone.`,
      `Help with customer communication, email drafting, support triage, sales follow-ups, policies, and business planning.`,
      `Use clean plain text with short paragraphs or simple bullet points starting with "- ". Avoid markdown heading hashes (###) or heavy formatting.`,
      `Be honest when sample context is provided and never invent legal guarantees or claim you accessed real external accounts.`,
    ].join(" ");

    const ai = getGeminiClient();
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: MODEL,
        input: promptParts.join("\n"),
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false,
      })
    );

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: "The assistant returned an empty response. Please try again." });
      return;
    }

    res.json({ reply });
  } catch (error) {
    console.error("[/api/chat]", error);
    res.status(getHttpStatus(error)).json({ error: formatApiErrorMessage(error) });
  }
});

app.post("/api/email/generate", async (req, res) => {
  try {
    const body = req.body as {
      incomingEmail?: unknown;
      senderName?: unknown;
      subject?: unknown;
      tone?: unknown;
      length?: unknown;
      intent?: unknown;
      businessName?: unknown;
      signature?: unknown;
      language?: unknown;
    };

    const incomingEmail =
      typeof body.incomingEmail === "string" ? body.incomingEmail.trim().slice(0, 6000) : "";
    if (!incomingEmail) {
      res.status(400).json({ error: "Please paste the incoming customer email." });
      return;
    }

    const senderName =
      typeof body.senderName === "string" ? body.senderName.trim().slice(0, 100) : "Customer";
    const subject =
      typeof body.subject === "string" ? body.subject.trim().slice(0, 160) : "Your inquiry";
    const allowedTones = ["Professional", "Warm & Friendly", "Empathetic", "Concise & Direct", "Executive"];
    const tone =
      typeof body.tone === "string" && allowedTones.includes(body.tone)
        ? body.tone
        : "Professional";
    const allowedLengths = ["Short", "Standard", "Detailed"];
    const length =
      typeof body.length === "string" && allowedLengths.includes(body.length)
        ? body.length
        : "Standard";
    const intent =
      typeof body.intent === "string" ? body.intent.trim().slice(0, 500) : "";
    const businessName =
      typeof body.businessName === "string" && body.businessName.trim()
        ? body.businessName.trim().slice(0, 80)
        : "VK Commerce Solutions";
    const signature =
      typeof body.signature === "string" && body.signature.trim()
        ? body.signature.trim().slice(0, 200)
        : "Videsh Kumar\nCustomer Success Team";
    const language =
      typeof body.language === "string" && body.language.trim()
        ? body.language.trim().slice(0, 40)
        : "English";

    const prompt = [
      `Draft a customer email reply on behalf of ${businessName}.`,
      `Language: ${language}`,
      `Tone: ${tone}`,
      `Length: ${length} (Short = 60-100 words, Standard = 110-180 words, Detailed = 190-260 words)`,
      `Sender name: ${senderName || "Customer"}`,
      `Original subject: ${subject || "Customer Inquiry"}`,
      intent ? `Specific instructions / goal for reply: ${intent}` : "",
      `Signature to close with:\n${signature}`,
      `\nIncoming customer email:\n"""\n${incomingEmail}\n"""`,
    ]
      .filter(Boolean)
      .join("\n");

    const ai = getGeminiClient();
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "You are an expert business communications specialist. Write crisp, human-sounding email replies with clear next steps and zero fluff. Use newline characters (\\n) cleanly in the email body.",
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              subject: {
                type: "string",
                description: "Ready-to-send reply email subject line.",
              },
              body: {
                type: "string",
                description: "Complete formatted email reply including greeting and closing signature.",
              },
              keyPoints: {
                type: "array",
                items: { type: "string" },
                description: "2 to 3 concise points addressed in the reply.",
              },
              followUpTip: {
                type: "string",
                description: "One practical internal follow-up recommendation for the support agent.",
              },
            },
            required: ["subject", "body", "keyPoints", "followUpTip"],
          },
        },
      })
    );

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: "No email draft was returned. Please try again." });
      return;
    }

    const parsed = JSON.parse(rawJson);
    res.json(parsed);
  } catch (error) {
    console.error("[/api/email/generate]", error);
    res.status(getHttpStatus(error)).json({ error: formatApiErrorMessage(error) });
  }
});

function normalizeExtractedField(value: unknown): string {
  if (typeof value !== "string") return "Not provided";
  const trimmed = value.trim();
  if (
    !trimmed ||
    /^(n\/?a|none|null|unknown|not\s+specified|not\s+mentioned|not\s+provided|unspecified|missing|-+)$/i.test(
      trimmed
    )
  ) {
    return "Not provided";
  }
  return trimmed.slice(0, 140);
}

app.post("/api/support/summarize", async (req, res) => {
  try {
    const body = req.body as {
      message?: unknown;
    };

    const message = typeof body.message === "string" ? body.message.trim().slice(0, 8000) : "";
    if (!message) {
      res.status(400).json({ error: "Please enter a customer message to summarize." });
      return;
    }

    const prompt = [
      "Summarize the following original customer message using ONLY facts explicitly stated in the text.",
      "Do NOT invent, assume, or infer any customer name, company name, order number, invoice number, product, date, or amount.",
      'If customer name, company name, or order number is missing from the message, output exactly "Not provided" for that field.',
      `\nOriginal Customer Message:\n"""\n${message}\n"""`,
    ].join("\n");

    const ai = getGeminiClient();
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction: [
          "You are a precise, fact-grounded customer operations analyst.",
          "Base every single word strictly on the original customer message provided by the user.",
          "NEVER invent, guess, or infer customer names, company names, order numbers, invoice numbers, dates, prices, or promises.",
          'For customerName, companyName, and orderNumber: copy the exact value only if explicitly written in the message; otherwise write exactly "Not provided".',
          'Do not write generic stand-ins like "Customer", "The Buyer", "Unknown Company", or "Valued Client" in those three fields.',
          "Keep the headline, summary, action items, and suggested acknowledgement accurate, concise, and professional.",
          "If key information such as an order number is missing and needed to resolve the request, mention that clearly in the action items (e.g., ask the customer to provide their order number).",
        ].join(" "),
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              headline: {
                type: "string",
                description:
                  "Short 5 to 9 word factual title describing the customer's issue using only provided details.",
              },
              customerName: {
                type: "string",
                description:
                  'Exact customer name explicitly stated in the message, or "Not provided" if missing.',
              },
              companyName: {
                type: "string",
                description:
                  'Exact customer company or organization explicitly stated in the message, or "Not provided" if missing.',
              },
              orderNumber: {
                type: "string",
                description:
                  'Exact order or invoice number explicitly stated in the message, or "Not provided" if missing.',
              },
              summary: {
                type: "string",
                description:
                  "2 to 3 accurate, professional sentences summarizing what is stated and what the customer needs, without inventing missing facts.",
              },
              customerIntent: {
                type: "string",
                description:
                  "Clear primary intent label (e.g., Refund Request, Shipping Delay, Billing Clarification, Replacement Request, Account Access, Product Inquiry).",
              },
              sentiment: {
                type: "string",
                enum: ["Positive", "Neutral", "Concerned", "Frustrated"],
              },
              urgency: {
                type: "string",
                enum: ["Low", "Medium", "High"],
              },
              actionItems: {
                type: "array",
                items: { type: "string" },
                description:
                  "2 to 4 clear, practical next steps for the support team based strictly on the message. Include requesting missing details when needed.",
              },
              suggestedNextReply: {
                type: "string",
                description:
                  "A polite, concise 2 to 3 sentence acknowledgement reply that uses only facts from the message and asks for missing identifiers if not provided.",
              },
            },
            required: [
              "headline",
              "customerName",
              "companyName",
              "orderNumber",
              "summary",
              "customerIntent",
              "sentiment",
              "urgency",
              "actionItems",
              "suggestedNextReply",
            ],
          },
        },
      })
    );

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: "No summary was returned. Please try again." });
      return;
    }

    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    const allowedSentiments = new Set(["Positive", "Neutral", "Concerned", "Frustrated"]);
    const allowedUrgencies = new Set(["Low", "Medium", "High"]);

    const normalized = {
      headline:
        typeof parsed.headline === "string" && parsed.headline.trim()
          ? parsed.headline.trim()
          : "Customer inquiry summary",
      customerName: normalizeExtractedField(parsed.customerName),
      companyName: normalizeExtractedField(parsed.companyName),
      orderNumber: normalizeExtractedField(parsed.orderNumber),
      summary:
        typeof parsed.summary === "string" && parsed.summary.trim()
          ? parsed.summary.trim()
          : "Not provided",
      customerIntent:
        typeof parsed.customerIntent === "string" && parsed.customerIntent.trim()
          ? parsed.customerIntent.trim()
          : "Not provided",
      sentiment:
        typeof parsed.sentiment === "string" && allowedSentiments.has(parsed.sentiment)
          ? parsed.sentiment
          : "Neutral",
      urgency:
        typeof parsed.urgency === "string" && allowedUrgencies.has(parsed.urgency)
          ? parsed.urgency
          : "Medium",
      actionItems: Array.isArray(parsed.actionItems)
        ? parsed.actionItems
            .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
            .map((item) => item.trim())
            .slice(0, 6)
        : [],
      suggestedNextReply:
        typeof parsed.suggestedNextReply === "string"
          ? parsed.suggestedNextReply.trim()
          : "",
    };

    res.json(normalized);
  } catch (error) {
    console.error("[/api/support/summarize]", error);
    res.status(getHttpStatus(error)).json({ error: formatApiErrorMessage(error) });
  }
});

app.post("/api/support/faq-answer", async (req, res) => {
  try {
    const body = req.body as {
      question?: unknown;
      faqs?: unknown;
      businessName?: unknown;
    };

    const question = typeof body.question === "string" ? body.question.trim().slice(0, 600) : "";
    if (!question) {
      res.status(400).json({ error: "Please enter a question to ask the FAQ assistant." });
      return;
    }

    const faqsList = Array.isArray(body.faqs)
      ? body.faqs
          .slice(0, 30)
          .filter(
            (f): f is { question: string; answer: string; category?: string } =>
              typeof f === "object" &&
              f !== null &&
              typeof (f as { question?: unknown }).question === "string" &&
              typeof (f as { answer?: unknown }).answer === "string"
          )
          .map(
            (f, idx) =>
              `${idx + 1}. [${(f.category || "General").slice(0, 40)}] Q: ${f.question.slice(0, 220)}\n   A: ${f.answer.slice(0, 600)}`
          )
          .join("\n")
      : "";

    const businessName =
      typeof body.businessName === "string" && body.businessName.trim()
        ? body.businessName.trim().slice(0, 80)
        : "VK Commerce Solutions";

    const prompt = [
      `Business: ${businessName}`,
      faqsList ? `Reference FAQ Knowledge Base:\n${faqsList}\n` : "",
      `Customer Question: ${question}`,
    ].join("\n");

    const ai = getGeminiClient();
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "Answer the customer's question clearly and concisely using the reference FAQ knowledge base. If the exact answer is not in the FAQ list, give a polite general response and suggest contacting the support team. Use plain text without markdown hashes.",
        generation_config: { thinking_level: "low" },
        store: false,
      })
    );

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({ error: "No FAQ answer was returned. Please try again." });
      return;
    }

    res.json({ answer });
  } catch (error) {
    console.error("[/api/support/faq-answer]", error);
    res.status(getHttpStatus(error)).json({ error: formatApiErrorMessage(error) });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VK AI Business Assistant server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
