// The worker stores unpacked JSON. A first visit gets the gzip stream directly.
// Keep a normal JSON fallback for unsupported browsers and interrupted downloads.
export async function packedData(url, request = fetch) {
  const raw = url.replace('.json.gz', '.json');
  if (raw !== url) {
    try {
      const response = await request(url);
      if (response.ok) {
        if (response.headers.get('X-Loop-JSON')) return await response.json();
        if (typeof DecompressionStream === 'function')
          return await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
      }
    } catch { /* Retry once with the ordinary JSON file. */ }
  }
  const response = await request(raw);
  if (!response.ok) throw new Error('Could not load game data.');
  return response.json();
}
