import test from 'node:test';
import assert from 'node:assert/strict';
import { inferenceConfig, requestArticle } from './blog-inference.mjs';

const env = { BLOG_AI_API_KEY: 'test-only', BLOG_AI_BASE_URL: 'https://api.openai.com/v1', BLOG_AI_MODEL: 'configured-model' };
const messages = [{ role: 'user', content: 'fixture' }];

test('missing configuration fails before sending any request', async () => {
  let called = false;
  await assert.rejects(requestArticle(messages, { env: { GITHUB_TOKEN: 'not-an-ai-key' }, fetchImpl: async () => { called = true; } }), /not configured/);
  assert.equal(called, false);
});

test('credentials cannot be sent to a different host or URL', () => {
  for (const base of ['http://api.openai.com/v1', 'https://api.openai.com.evil.test/v1', 'https://api.openai.com@evil.test/v1', 'https://api.openai.com/v1?redirect=evil', 'https://models.github.ai/inference']) {
    assert.throws(() => inferenceConfig({ ...env, BLOG_AI_BASE_URL: base }), /not an approved/);
  }
});

test('uses the explicitly configured provider, model and secret', async () => {
  const article = { slug: 'fixture-article' };
  const result = await requestArticle(messages, { env, fetchImpl: async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/chat/completions');
    assert.equal(options.headers.Authorization, 'Bearer test-only');
    assert.equal(options.redirect, 'error');
    assert.equal(JSON.parse(options.body).model, 'configured-model');
    return Response.json({ choices: [{ message: { content: JSON.stringify(article) } }] });
  } });
  assert.deepEqual(result, article);
});

test('accepts the configured DeepSeek endpoint', () => {
  assert.equal(inferenceConfig({ ...env, BLOG_AI_BASE_URL: 'https://api.deepseek.com/v1/' }).baseUrl, 'https://api.deepseek.com/v1');
});

test('plain OK response reproduces the incident without writing an article', async () => {
  await assert.rejects(requestArticle(messages, { env, fetchImpl: async () => new Response('OK\n') }), /non-JSON/);
});

test('authentication failures do not expose provider response bodies', async () => {
  await assert.rejects(requestArticle(messages, { env, fetchImpl: async () => new Response('private-provider-detail', { status: 401 }) }), e => e.message === 'Blog AI inference HTTP 401');
});

test('empty or invalid article responses fail explicitly', async () => {
  for (const content of [undefined, '', 'not json', '[]', 'null']) {
    await assert.rejects(requestArticle(messages, { env, fetchImpl: async () => Response.json({ choices: [{ message: { content } }] }) }));
  }
});
