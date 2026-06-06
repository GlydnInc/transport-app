// src/app/api/clique/handle/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const MAX_CHANGES_PER_YEAR = 4;
const HANDLE_REGEX         = /^[a-zA-Z0-9_]{3,20}$/;

export async function POST(req: NextRequest): Promise<NextResponse> {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (s) => s.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated." }, { status: 401 });

  let body: { handle?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid body." }, { status: 400 }); }

  const { handle } = body;
  if (!handle || !HANDLE_REGEX.test(handle)) {
    return NextResponse.json({ error: "Handle must be 3–20 characters: letters, numbers, underscores only." }, { status: 400 });
  }

  // Load current profile
  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("clique_handle, clique_handle_changes_this_year")
    .eq("id", user.id)
    .single();

  const changesThisYear: number = profile?.clique_handle_changes_this_year ?? 0;

  if (changesThisYear >= MAX_CHANGES_PER_YEAR) {
    return NextResponse.json({ error: `Handle change limit reached (${MAX_CHANGES_PER_YEAR}/year).` }, { status: 429 });
  }

  // Duplicate check
  const { data: existing } = await (supabase as any)
    .from("profiles")
    .select("id")
    .eq("clique_handle", handle)
    .neq("id", user.id)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Handle already taken." }, { status: 409 });
  }

  const { error: updateErr } = await (supabase as any)
    .from("profiles")
    .update({
      clique_handle:                      handle,
      clique_handle_changes_this_year:    changesThisYear + 1,
    })
    .eq("id", user.id);

  if (updateErr) {
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }

  return NextResponse.json({ success: true, handle, changesRemaining: MAX_CHANGES_PER_YEAR - changesThisYear - 1 });
}