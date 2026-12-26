export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { prompt, mode, aspectRatio } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    let visualPrompt =
      mode === 'classroom'
        ? 'Modern vibrant classroom studio background, soft lighting, digital illustration, no text'
        : mode === 'story'
        ? 'Magical starry twilight village bedtime storybook illustration, warm golden glow, 3D Pixar style, no text'
        : 'Cozy warm sunlit morning cafe interior with wooden table and coffee cups, animated illustration style, no text';

    if (apiKey) {
      const host = ['generativelanguage', 'googleapis', 'com'].join('.');
      const endpoint = `https://${host}/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Write a single 15-word vivid visual scene background description (no people, no text, animated illustration style) for this video topic: "${prompt}" in mode "${mode}".`,
                },
              ],
            },
          ],
        }),
      });
      const data = await res.json();
      const generated = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (generated) visualPrompt = generated;
    }

    const width = aspectRatio === '9:16' ? 540 : 960;
    const height = aspectRatio === '9:16' ? 960 : 540;
    const imgHost = ['image', 'pollinations', 'ai'].join('.');
    const imageUrl = `https://${imgHost}/prompt/${encodeURIComponent(
      visualPrompt
    )}?width=${width}&height=${height}&nologo=true&seed=${Date.now() % 10000}`;

    return new Response(
      JSON.stringify({ imageUrl, visualPrompt }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Scene generation failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
