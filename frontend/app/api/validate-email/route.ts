import { NextResponse } from "next/server";
import { z } from "zod";
import dns from "node:dns/promises";

export const runtime = "nodejs"; 

function normalizeEmail(s: string) {
  const trimmed = s.trim();
  const at = trimmed.lastIndexOf("@");
  if (at === -1) return trimmed;
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1).toLowerCase();
  return `${local}@${domain}`;
}

const bodySchema = z.object({ email: z.string().min(1) });

export async function POST(req: Request) {
  try {
    const { email } = bodySchema.parse(await req.json());
    const cleaned = normalizeEmail(email);
    const domain = cleaned.split("@")[1];

    if (!domain) {
      return NextResponse.json({ deliverable: false }, { status: 200 });
    }

    let deliverable = false;
    try {
      const mx = await dns.resolveMx(domain);
      deliverable = Array.isArray(mx) && mx.length > 0;
    } catch {}

    if (!deliverable) {
      try {
        const a = await dns.resolve(domain);
        deliverable = Array.isArray(a) && a.length > 0;
      } catch {}
    }

    return NextResponse.json({ deliverable }, { status: 200 });
  } catch {
    return NextResponse.json({ deliverable: false }, { status: 200 });
  }
}
