import { NextResponse } from "next/server";
import { tikTokSaverApi } from "@/lib/constants";
import {ratelimit} from  "@/lib/services/redisRateLimiter"
import { notTikTokProblem, problemResponse, rateProblem, saverDownProblem } from "@/lib/errors";
import { isValidTikTokUrl } from "@/lib/saverUtils/utils";




export async function POST(req: Request) {
  try {
    // A. Rate Limiting Check
    const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
    const { success, limit, reset } = await ratelimit.limit(ip);

    if (!success) {
      return problemResponse(rateProblem("how quickly you can save videos", "a few seconds"), 429, {
        "X-RateLimit-Limit": limit.toString(),
        "X-RateLimit-Reset": reset.toString(),
      });
    }

    // B. Input Extraction & Validation
    const { url } = await req.json().catch(() => ({}));

    // C. Server-Side Regex Gate
    if (typeof url !== "string" || !isValidTikTokUrl(url)) {
      return problemResponse(notTikTokProblem, 400);
    }

    // D. Fetch with Timeout (Veteran move: don't let 3rd party APIs hang your server)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

    const api = `${tikTokSaverApi}?url=${encodeURIComponent(url)}`;

    const response = await fetch(api, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return problemResponse(saverDownProblem, 503);
    }

    const data = await response.json();

    if (!data?.data) {
      return problemResponse(
        {
          kind: "locked",
          title: "We can't see that video",
          detail: "TikTok has nothing public at this link. The video may be private, deleted, or limited to friends.",
          tips: ["Open the link in a private browser window to check it.", "In TikTok, tap Share, then Copy link, and paste it again."],
          code: "TIKTOK-PRIVATE",
        },
        404,
      );
    }

    // E. Clean Response Mapping
    return NextResponse.json({
      title: data.data.title,
      thumbnail: data.data.cover,
      videoNoWM: data.data.play,
      audio: data.data.music,
    });
  } catch (error) {
    console.error("SAVER_ERROR:", error);
    return problemResponse(saverDownProblem, 503);
  }
}
