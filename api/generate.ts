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
    const {
      prompt,
      language,
      mode,
      characters,
      durationSec,
      voiceGender,
      voiceAge,
    } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'Missing GEMINI_API_KEY in Vercel settings' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const lineTarget = durationSec <= 30 ? 4 : durationSec <= 60 ? 7 : 12;

    const systemPrompt = `You are OmniStudio AI's multilingual video and classroom director.
Generate a complete structured script in the requested language (${language}) for mode "${mode}".
Cast available: ${characters.join(', ')}. Voice profile: ${voiceAge} ${voiceGender}.
Target dialogue lines: ${lineTarget}.

Return ONLY valid JSON matching this exact structure:
{
  "boardLines": ["Title on board", "Step 1...", "Step 2...", "Formula/Summary..."],
  "script": [
    { "speaker": "Character Name", "text": "Spoken dialogue in target language" }
  ]
}

Rules:
- If mode is "classroom", "boardLines" MUST contain 5-7 clear, accurate step-by-step definitions, formulas, and worked examples for the board, while "script" is the teacher explaining each line clearly.
- If mode is "cafe", distribute "script" turns naturally across all selected characters sitting together.
- If mode is "story", write an engaging moral story narrated warmly in the requested language.
- Write ALL spoken "text" strictly in the requested language (${language}).`;

    const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    const endpoint = `https://${host}/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${systemPrompt}\n\nUser Topic/Story Request: ${prompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      }),
    });

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Generation failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
