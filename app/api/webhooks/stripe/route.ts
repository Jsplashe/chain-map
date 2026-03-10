import { NextResponse } from "next/server";

// Placeholder — Stripe webhooks to be wired in a later phase.
export async function POST() {
  return NextResponse.json({ received: true }, { status: 200 });
}
