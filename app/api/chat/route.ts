import { NextResponse } from 'next/server';

/**
 * Optional LLM polish for follow-up chat.
 * - No GROQ_API_KEY  -> { answer: null } and the client uses its local engine.
 * - Any network/model error -> { answer: null } (never a dead demo).
 * The key is read ONLY on the server (Vercel env var), never shipped to the browser.
 */
export async function POST(req: Request) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return NextResponse.json({ answer: null, mode: 'local' });

  let body: { question?: string; context?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ answer: null, mode: 'local' });
  }
  const question = (body.question ?? '').slice(0, 600);
  const context = (body.context ?? '').slice(0, 4000);
  if (!question) return NextResponse.json({ answer: null, mode: 'local' });

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        temperature: 0.3,
        max_tokens: 420,
        messages: [
          {
            role: 'system',
            content:
              'You are Nivaaran, a helpful Indian welfare-appeals caseworker. Answer ONLY from the case context provided. Be concise, warm, practical. Remind the user to verify deadlines on the official portal. Never invent a law, fee, or date that is not in the context.',
          },
          { role: 'user', content: `Case context:\n${context}\n\nQuestion: ${question}` },
        ],
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return NextResponse.json({ answer: null, mode: 'local' });
    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content?.trim();
    return NextResponse.json({ answer: answer || null, mode: answer ? 'groq' : 'local' });
  } catch {
    return NextResponse.json({ answer: null, mode: 'local' });
  }
}
