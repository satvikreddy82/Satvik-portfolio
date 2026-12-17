import test from 'node:test';
import assert from 'node:assert/strict';
import { handleFeedback } from '../api/feedback.js';

const env = { SUPABASE_URL:'https://example.supabase.co', SUPABASE_SECRET_KEY:'sb_secret_test' };
const submit = (body, headers = {}) => new Request('https://portfolio.example/api/feedback', {
  method:'POST', headers:{'content-type':'application/json', ...headers}, body:JSON.stringify(body)
});
test('rejects non-POST requests', async () => {
  assert.equal((await handleFeedback(new Request('https://portfolio.example/api/feedback'), env)).status, 405);
});
test('rejects empty and oversized messages', async () => {
  for (const message of ['', '  ', 'a'.repeat(1501)]) {
    assert.equal((await handleFeedback(submit({message}), env)).status, 400);
  }
});
test('rejects cross-site browser submissions', async () => {
  assert.equal((await handleFeedback(submit({message:'hello'}, {origin:'https://other.example'}), env)).status, 403);
});
test('rejects oversized bodies', async () => {
  assert.equal((await handleFeedback(submit({message:'a'.repeat(17000)}), env)).status, 413);
});
test('returns an honest unavailable response without credentials', async () => {
  const result = await handleFeedback(submit({message:'hello'}), {});
  assert.equal(result.status, 503);
  assert.equal((await result.json()).saved, false);
});
test('valid feedback is saved with server-only API credentials', async () => {
  const result = await handleFeedback(submit({message:'  Great work!  '}), env, async (url, opts) => {
    assert.equal(url.href, 'https://example.supabase.co/rest/v1/feedback');
    assert.equal(opts.headers.apikey, env.SUPABASE_SECRET_KEY);
    assert.deepEqual(JSON.parse(opts.body), {message:'Great work!'});
    return new Response(null, {status:201});
  });
  assert.equal(result.status, 201);
  assert.deepEqual(await result.json(), {saved:true});
});
test('database rejection does not report success', async () => {
  const result = await handleFeedback(submit({message:'hello'}), env, async () => new Response(null, {status:401}));
  assert.equal(result.status, 502);
  assert.equal((await result.json()).saved, false);
});
