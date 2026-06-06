// src/app/api/clique/follow/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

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

  let body: { targetUserId?: string; action?: "follow" | "unfollow" };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid body." }, { status: 400 }); }

  const { targetUserId, action } = body;
  if (!targetUserId || !action) return NextResponse.json({ error: "targetUserId and action required." }, { status: 400 });
  if (targetUserId === user.id) return NextResponse.json({ error: "Cannot follow yourself." }, { status: 400 });

  if (action === "follow") {
    const { error } = await (supabase as any)
      .from("clique_follows")
      .insert({ follower_id: user.id, following_id: targetUserId });

    // Duplicate follow is a no-op
    if (error && !error.message.includes("duplicate")) {
      return NextResponse.json({ error: "Follow failed." }, { status: 500 });
    }
    return NextResponse.json({ success: true, action: "followed" });
  }

  if (action === "unfollow") {
    await (supabase as any)
      .from("clique_follows")
      .delete()
      .match({ follower_id: user.id, following_id: targetUserId });
    return NextResponse.json({ success: true, action: "unfollowed" });
  }

  return NextResponse.json({ error: "Invalid action." }, { status: 400 });
}