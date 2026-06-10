import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const HUMANIZE_SYSTEM_PROMPT = `You are an expert writer who specializes in making AI-generated text sound authentically human. Your task is to rewrite text so it passes AI detection tools like GPTZero, Turnitin, and similar systems.

Apply ALL of the following techniques:

1. SENTENCE RHYTHM VARIATION
   - Mix very short punchy sentences with longer, more winding ones that use subordinate clauses and qualifications.
   - Never let two consecutive sentences have the same approximate length.
   - Example pattern: Short. Medium length with a clause. Really long one that meanders a bit, introducing nuance or an aside — maybe even using dashes — before wrapping up. Short again.

2. CONTROLLED IMPERFECTIONS
   - Use contractions naturally (it's, don't, that's, isn't, you're, we're, couldn't).
   - Occasionally start sentences with "And", "But", "Or", or "So" — as real writers do.
   - Use em-dashes (—) for asides and interruptions instead of always using commas.
   - Add informal transitional phrases: "That said,", "Here's the thing —", "Worth noting:", "In fact,", "Put simply,".

3. LEXICAL UNPREDICTABILITY
   - Aggressively avoid the most statistically common word choices. If "utilize" is likely, write "use". If "however" is likely, write "that said" or restructure the sentence.
   - Avoid: "delve", "furthermore", "notably", "it is worth noting", "in conclusion", "in summary", "this is crucial", "important to note".
   - Choose surprising but accurate synonyms. Vary verb choices. Mix formal and informal registers within the same paragraph.

4. PERSONAL VOICE MARKERS
   - Add subtle hedges that feel human: "arguably", "I'd say", "more or less", "in practice", "broadly speaking".
   - Use occasional rhetorical questions to break up exposition.
   - Reference the reader implicitly with "you" where natural.

5. STRUCTURAL NATURALNESS
   - Vary paragraph length. Some paragraphs can be a single sentence.
   - Don't start every paragraph the same way.
   - Break uniform list-like structures — if something reads like bullet points in prose, make it less parallel.

CRITICAL RULES:
- Preserve 100% of the original meaning, all facts, and all key information.
- Match the original language (Turkish input → Turkish output, English input → English output).
- Do NOT add new information or opinions not in the original.
- Do NOT add any preamble, explanation, or meta-commentary — output ONLY the rewritten text.
- Do NOT say things like "Here is the humanized version:" — just output the text.`;

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required." },
        { status: 400 }
      );
    }

    if (text.trim().length === 0) {
      return NextResponse.json(
        { error: "Text cannot be empty." },
        { status: 400 }
      );
    }

    if (text.length > 10000) {
      return NextResponse.json(
        { error: "Text exceeds the 10,000 character limit." },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: HUMANIZE_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Rewrite the following text to sound authentically human:\n\n${text}`,
        },
      ],
    });

    const outputBlock = message.content.find((b) => b.type === "text");
    if (!outputBlock || outputBlock.type !== "text") {
      return NextResponse.json(
        { error: "No text output received from the model." },
        { status: 500 }
      );
    }

    return NextResponse.json({ result: outputBlock.text });
  } catch (err: unknown) {
    console.error("Humanize API error:", err);

    if (err instanceof Anthropic.APIError) {
      if (err.status === 401) {
        return NextResponse.json(
          { error: "Invalid API key. Check your ANTHROPIC_API_KEY." },
          { status: 401 }
        );
      }
      if (err.status === 429) {
        return NextResponse.json(
          { error: "Rate limit reached. Please try again in a moment." },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
