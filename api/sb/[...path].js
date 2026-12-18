export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const baseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');

  if (!baseUrl) {
    return res.status(500).json({
      error: 'VITE_SUPABASE_URL is not configured in environment variables.',
    });
  }

  const rawPath = req.url || '/';
  const withoutPrefix = rawPath.replace(/^\/api\/sb/, '') || '/';
  const urlObj = new URL(withoutPrefix.startsWith('/') ? withoutPrefix : `/${withoutPrefix}`, 'http://localhost');
  urlObj.searchParams.delete('...path');
  const subPath = `${urlObj.pathname}${urlObj.search}`;
  const targetUrl = `${baseUrl}${subPath}`;

  const forwardHeaders = {};
  for (const [key, value] of Object.entries(req.headers || {})) {
    const lower = key.toLowerCase();
    if (
      lower === 'host' ||
      lower === 'connection' ||
      lower === 'content-length' ||
      lower.startsWith('x-vercel-') ||
      lower.startsWith('x-forwarded-')
    ) {
      continue;
    }
    if (value !== undefined) {
      forwardHeaders[key] = value;
    }
  }

  let body;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    if (chunks.length > 0) {
      body = Buffer.concat(chunks);
    }
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body,
      redirect: 'manual',
    });

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (
        lower === 'content-encoding' ||
        lower === 'transfer-encoding' ||
        lower === 'content-length'
      ) {
        return;
      }
      res.setHeader(key, value);
    });

    const payload = Buffer.from(await upstream.arrayBuffer());
    return res.send(payload);
  } catch (err) {
    return res.status(502).json({
      error: err?.message || 'Unable to reach Supabase authentication server.',
    });
  }
}
