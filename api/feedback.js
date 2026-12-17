/*
 * VERCEL SERVERLESS FEEDBACK API
 * Receives anonymous feedback, validates it, then stores it in Supabase.
 * The database secret stays on the server, never in public/ or GitHub.
 * Run supabase/feedback.sql once before configuring the environment.
 */
const MAX_MESSAGE_LENGTH = 1500;
const MAX_BODY_BYTES = 16000;

function json(data, status, headers = {}) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers }
  });
}

// Bound the request size even when Content-Length is unavailable.
async function readBody(request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    throw new RangeError('Body too large');
  }
  if (!request.body) throw new SyntaxError('Missing body');
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError('Body too large');
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

// Exported separately so local development and automated tests use the same API.
export async function handleFeedback(request, env = process.env, fetcher = fetch) {
  if (request.method !== 'POST') {
    return json({ saved: false, error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }

  // Reject ordinary cross-site browser submissions. This is not spam protection.
  const origin = request.headers.get('origin');
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      (origin && origin !== new URL(request.url).origin)) {
    return json({ saved: false, error: 'Cross-site request rejected.' }, 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json({ saved: false, error: 'Send JSON.' }, 415);
  }

  let body;
  try {
    body = await readBody(request);
  } catch (error) {
    return json({ saved: false, error: 'Invalid or oversized request.' },
      error instanceof RangeError ? 413 : 400);
  }

  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return json({ saved: false, error: 'Write a message of 1–1500 characters.' }, 400);
  }

  // Configure these server-only variables in Vercel > Settings > Environment Variables.
  const url = env.SUPABASE_URL?.trim();
  const secret = env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !secret) {
    return json({ saved: false, error: 'Feedback is not configured yet.' }, 503);
  }

  try {
    const endpoint = new URL('/rest/v1/feedback', url);
    if (endpoint.protocol !== 'https:') throw new Error('Invalid database URL');
    const response = await fetcher(endpoint, {
      method: 'POST',
      headers: {
        apikey: secret,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ message }),
      signal: AbortSignal.timeout(8000),
      redirect: 'error'
    });
    // Never tell visitors a message was saved until the database confirms it.
    if (response.status !== 201) {
      console.error('Feedback storage failed:', response.status);
      return json({ saved: false, error: 'Could not save feedback. Try again later.' }, 502);
    }
    return json({ saved: true }, 201);
  } catch {
    console.error('Feedback storage unavailable.');
    return json({ saved: false, error: 'Could not save feedback. Try again later.' }, 502);
  }
}

// Vercel's Node.js runtime invokes this handler for /api/feedback.
export default { fetch: request => handleFeedback(request) };
