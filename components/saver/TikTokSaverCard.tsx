"use client";

import { useState } from "react";
import { Download, Loader2, Music } from "lucide-react";
import { ErrorPanel } from "@/components/site/error-panel";
import { connectionProblem, notTikTokProblem, ProblemError, readProblem, saverDownProblem, toProblem, type Problem } from "@/lib/errors";
import { isValidTikTokUrl } from "@/lib/saverUtils/utils";
import { SAVER_API_URL } from "@/lib/constants";
import { tikTokSaverResponse } from "@/lib/types/saverTypes";

export default function TikTokSaverCard() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<tikTokSaverResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [choice, setChoice] = useState<"video" | "audio" | null>(null);
  const [progress, setProgress] = useState(0);
  const [problem, setProblem] = useState<Problem | null>(null);

  const postUrlToBackend = async () => {
    setProblem(null);

    if (!isValidTikTokUrl(url)) {
      setProblem(notTikTokProblem);
      setResult(null);
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(SAVER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.videoNoWM) {
        throw new ProblemError(readProblem(data, saverDownProblem));
      }

      setResult(data);
    } catch (err) {
      setProblem(toProblem(err));
    }

    setLoading(false);
  };

  const pasteClipboard = async () => {
    try {
      setUrl(await navigator.clipboard.readText());
      setResult(null);
      setProblem(null);
    } catch {
      setProblem({
        kind: "locked",
        title: "Your browser kept the clipboard closed",
        detail: "Browsers ask before a site may read what you copied, and this time the answer was no.",
        tips: ["Press and hold inside the box, then choose Paste."],
        code: "CLIPBOARD",
      });
    }
  };

  const clearInput = () => {
    setUrl("");
    setResult(null);
    setProblem(null);
  };

  const handleDownload = async (fileUrl: string, filename: string) => {
    setDownloading(true);
    setProgress(0);

    try {
      const response = await fetch(fileUrl);

      if (!response.ok || !response.body) throw new Error("Stream not supported");

      const reader = response.body.getReader();
      const contentLength = Number(response.headers.get("Content-Length"));

      let receivedLength = 0;
      const chunks: BlobPart[] = [];

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        if (value) {
          chunks.push(value);
          receivedLength += value.length;

          if (contentLength) {
            const percent = Math.round((receivedLength / contentLength) * 100);
            setProgress(percent);
          }
        }
      }

      const blob = new Blob(chunks);

      const blobUrl = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);

      a.click();

      a.remove();
      window.URL.revokeObjectURL(blobUrl);

      setTimeout(() => {
        setDownloading(false);
        setProgress(0);
      }, 600);
    } catch (err) {
      setDownloading(false);
      console.error("TIKTOK_DOWNLOAD:", err);
      setProblem({
        ...connectionProblem(),
        title: "The download was cut off",
        detail: "The file started but didn't arrive in full. TikTok's links also expire after a while.",
        tips: ["Press Try again to get a fresh link, then download once more."],
        code: "TIKTOK-CUT",
      });
    }
  };

  const field = "min-h-14 rounded-full px-6 font-semibold";

  return (
    <div className="mx-auto max-w-4xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!loading) postUrlToBackend();
        }}
        noValidate
      >
        <label htmlFor="tiktok-link" className="font-serif text-3xl">
          Paste your TikTok link
        </label>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <input
              id="tiktok-link"
              type="url"
              inputMode="url"
              placeholder="https://vm.tiktok.com/…"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setResult(null);
                setProblem(null);
              }}
              className="h-14 w-full rounded-full border-2 border-foreground bg-white pl-6 pr-24 text-lg placeholder:text-muted-foreground"
            />
            <button
              type="button"
              onClick={url ? clearInput : pasteClipboard}
              className="absolute right-1.5 top-1.5 min-h-11 rounded-full px-4 font-semibold hover:bg-foreground/10"
            >
              {url ? "Clear" : "Paste"}
            </button>
          </div>
          <button type="submit" disabled={loading} className={`${field} magnet inline-flex items-center justify-center gap-2 bg-foreground text-background disabled:opacity-70`}>
            {loading && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />}
            {loading ? "Finding it…" : "Find video"}
          </button>
        </div>
      </form>

      {problem && (
        <div className="mt-6">
          <ErrorPanel problem={problem} onRetry={postUrlToBackend} />
        </div>
      )}

      {result && (
        <div className="mt-8 grid gap-6 border-t-2 border-foreground pt-8 sm:grid-cols-[13rem_1fr] sm:gap-10">
          <img src={result.thumbnail} alt="" className="aspect-[3/4] w-40 rounded-2xl bg-muted object-cover sm:w-full" />
          <div>
            <h2 className="line-clamp-4 font-serif text-3xl leading-tight [overflow-wrap:anywhere]">{result.title || "Your video is ready"}</h2>
            {downloading ? (
              <div role="status" className="mt-6 max-w-md">
                <p className="text-lg font-semibold">
                  Saving the {choice === "audio" ? "sound" : "video"}… {progress > 0 && <span className="tabular-nums">{progress}%</span>}
                </p>
                <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-full bg-foreground/15">
                  <div className="h-full origin-left bg-primary transition-transform" style={{ transform: `scaleX(${Math.max(4, progress) / 100})` }} />
                </div>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setChoice("video");
                    handleDownload(result.videoNoWM, "tiktok-video.mp4");
                  }}
                  className={`${field} magnet inline-flex items-center gap-2.5 bg-moss text-moss-foreground`}
                >
                  <Download aria-hidden className="h-5 w-5" /> Save the video
                </button>
                {result.audio && (
                  <button
                    type="button"
                    onClick={() => {
                      setChoice("audio");
                      handleDownload(result.audio, "tiktok-audio.mp3");
                    }}
                    className={`${field} inline-flex items-center gap-2.5 border-2 border-foreground hover:bg-foreground hover:text-background`}
                  >
                    <Music aria-hidden className="h-5 w-5" /> Only the sound
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
