import { adminAuth } from "@/lib/firebase/admin";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 días

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Token required" }, { status: 400 });
    }

    // Verifica firma, expiración y revocación
    const decodedToken = await adminAuth.verifyIdToken(token, true);

    const sessionCookie = await adminAuth.createSessionCookie(token, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
    });

    const cookieStore = await cookies();
    cookieStore.set("session", sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return NextResponse.json(
      { success: true, uid: decodedToken.uid },
      { status: 200 },
    );
  } catch (error: unknown) {
    const code = (error as { code?: string }).code;
    const isAuthError = typeof code === "string" && code.startsWith("auth/");

    console.error("Session creation error:", code ?? error);

    return NextResponse.json(
      {
        error: isAuthError
          ? "Invalid token"
          : process.env.NODE_ENV !== "production"
            ? (error as Error).message
            : "Failed to create session",
      },
      { status: isAuthError ? 401 : 500 },
    );
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;

  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  try {
    const decoded = await adminAuth.verifySessionCookie(session, true);
    return NextResponse.json({
      user: { uid: decoded.uid, email: decoded.email ?? null },
    });
  } catch {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
  return NextResponse.json({ success: true });
}
