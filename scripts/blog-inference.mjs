const allowedBases = new Set([
  'https://api.openai.com/v1',
  'https://api.deepseek.com',
  'https://api.deepseek.com/v1',
]);

export function inferenceConfig(env = process.env) {
  const apiKey = env.BLOG_AI_API_KEY?.trim();
  const baseUrl = env.BLOG_AI_BASE_URL?.trim().replace(/\/$/, '');
  const model = env.BLOG_AI_MODEL?.trim();
  if (!apiKey || !baseUrl || !model) {
    throw new Error('Blog AI is not configured: set BLOG_AI_API_KEY, BLOG_AI_BASE_URL and BLOG_AI_MODEL. GITHUB_TOKEN is not an inference credential.');
  }
  if (!allowedBases.has(baseUrl)) throw new Error('Blog AI base URL is not an approved provider endpoint.');
  return { apiKey, baseUrl, model };
}

export async function requestArticle(messages, { env = process.env, fetchImpl = fetch } = {}) {
  const { apiKey, baseUrl, model } = inferenceConfig(env);
  const response = await fetchImpl(baseUrl + '/chat/completions', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(60_000),
    headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, temperature: 0.6, max_tokens: 4000, response_format: { type: 'json_object' } }),
  });
  // Provider response bodies can contain private request details. Report only status.
  if (!response.ok) throw new Error('Blog AI inference HTTP ' + response.status);
  let envelope;
  try { envelope = await response.json(); }
  catch { throw new Error('Blog AI returned a non-JSON response. No article was written.'); }
  const raw = envelope?.choices?.[0]?.message?.content;
  if (typeof raw !== 'string' || !raw.trim()) throw new Error('Blog AI returned no article content.');
  let article;
  try { article = JSON.parse(raw); }
  catch { throw new Error('Blog AI returned invalid article JSON. No article was written.'); }
  if (!article || typeof article !== 'object' || Array.isArray(article)) throw new Error('Blog AI article must be a JSON object.');
  return article;
}
