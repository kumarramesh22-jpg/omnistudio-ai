import { neon } from '@neondatabase/serverless';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return new Response(
      JSON.stringify({ offline: true, credits: 120 }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const sql = neon(dbUrl);

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const userId = url.searchParams.get('userId') || 'guest-user';

      const rows = await sql`
        INSERT INTO user_wallets (user_id, credits)
        VALUES (${userId}, 120)
        ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
        RETURNING credits;
      `;
      return new Response(
        JSON.stringify({ credits: rows[0]?.credits ?? 120, dbConnected: true }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const { action, userId = 'guest-user' } = body;

      if (action === 'verify_upi') {
        const { utr, packLabel, creditsToAdd, amountINR } = body;
        if (!/^\d{12}$/.test(utr)) {
          return new Response(
            JSON.stringify({ error: 'Enter a valid 12-digit UTR number.' }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const existing = await sql`SELECT utr FROM upi_transactions WHERE utr = ${utr};`;
        if (existing.length > 0) {
          return new Response(
            JSON.stringify({ error: 'This UTR ID has already been redeemed.' }),
            { status: 409, headers: { 'Content-Type': 'application/json' } }
          );
        }

        await sql`
          INSERT INTO upi_transactions (utr, user_id, pack_label, credits_added, amount_inr)
          VALUES (${utr}, ${userId}, ${packLabel}, ${creditsToAdd}, ${amountINR});
        `;

        const updated = await sql`
          INSERT INTO user_wallets (user_id, credits)
          VALUES (${userId}, ${120 + creditsToAdd})
          ON CONFLICT (user_id)
          DO UPDATE SET credits = user_wallets.credits + ${creditsToAdd}, updated_at = NOW()
          RETURNING credits;
        `;

        return new Response(
          JSON.stringify({ credits: updated[0].credits }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (action === 'deduct') {
        const { creditsToDeduct } = body;
        const current = await sql`SELECT credits FROM user_wallets WHERE user_id = ${userId};`;
        const bal = current[0]?.credits ?? 120;
        if (bal < creditsToDeduct) {
          return new Response(
            JSON.stringify({ error: 'Insufficient credits' }),
            { status: 402, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const updated = await sql`
          UPDATE user_wallets
          SET credits = credits - ${creditsToDeduct}, updated_at = NOW()
          WHERE user_id = ${userId}
          RETURNING credits;
        `;
        return new Response(
          JSON.stringify({ credits: updated[0].credits }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(JSON.stringify({ error: 'Invalid request' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Database error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
