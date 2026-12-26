export const config = {
  runtime: 'edge',
};

const VOICE_MAP: Record<string, string> = {
  'Female-Elderly': 'EXAVITQu4vr4xnSDxMaL',       // Sarah (Warm, expressive)
  'Female-Middle-Aged': '21m00Tcm4TlvDq8ikWAM',   // Rachel (Clear presenter)
  'Female-Young Adult': 'MF3mGyEYCl7XYWbV9V6O',   // Elli (Youthful)
  'Female-Child': 'jBpfuIE2acCO8z3wKNLl',         // Gigi (Playful child-like)
  'Male-Elderly': 'VR6AewLTigWG4xSOukaG',         // Arnold (Deep mature)
  'Male-Middle-Aged': 'pNInz6obpgDQGcFmaJgB',     // Adam (Clear mentor)
  'Male-Young Adult': 'TxGEqnHWrfWFTfGW9XjX',     // Josh (Conversational)
  'Male-Child': 'SOYHLrjzK2X1ezoPC6cr',           // Harry (Energetic young)
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { text, voiceGender, voiceAge } = await req.json();
    const apiKey = process.env.ELEVENLABS_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({ fallback: true, error: 'ELEVENLABS_API_KEY not set' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const key = `${voiceGender}-${voiceAge}`;
    const voiceId = VOICE_MAP[key] || VOICE_MAP[`${voiceGender}-Middle-Aged`] || '21m00Tcm4TlvDq8ikWAM';

    const host = ['api', 'elevenlabs', 'io'].join('.');
    const ttsRes = await fetch(`https://${host}/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: text.slice(0, 1200),
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.78,
        },
      }),
    });

    if (!ttsRes.ok) {
      const errText = await ttsRes.text();
      return new Response(
        JSON.stringify({ fallback: true, error: errText }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const audioBuffer = await ttsRes.arrayBuffer();
    return new Response(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ fallback: true, error: err?.message || 'TTS failed' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
