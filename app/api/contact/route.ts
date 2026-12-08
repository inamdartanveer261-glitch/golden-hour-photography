import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional(),
  event_type: z.string().trim().max(120).optional(),
  event_date: z.string().date().nullable().optional(),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please complete the required fields correctly." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ success: true });
  const inquiry = { ...parsed.data };
  delete inquiry.website;
  const supabase = await createClient();
  const { error } = await supabase.from("contact_inquiries").insert({
    ...inquiry,
    phone: inquiry.phone || null,
    event_type: inquiry.event_type || null,
    event_date: inquiry.event_date || null,
  });
  if (error) return NextResponse.json({ error: "Your enquiry could not be sent right now. Please try again later." }, { status: 503 });
  return NextResponse.json({ success: true }, { status: 201 });
}
