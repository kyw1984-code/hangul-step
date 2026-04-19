import { NextResponse } from 'next/server';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const { email } = (await req.json()) as { email?: string };
    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    const endpoint = process.env.WAITLIST_WEBHOOK_URL;
    if (endpoint) {
      const forward = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          source: 'hangulstep-landing',
          submittedAt: new Date().toISOString(),
        }),
      });
      if (!forward.ok) {
        return NextResponse.json(
          { error: 'Upstream rejected the request' },
          { status: 502 },
        );
      }
    } else {
      // No webhook configured — accept the submission and log.
      // Replace with Resend/Mailchimp/ConvertKit integration before launch.
      console.log('[waitlist] (no webhook) accepted', email);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
