"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Loader2, Download, Gauge, FileAudio, ArrowRight } from "lucide-react"
import { DropZone, StepTitle } from "../tool-parts"
import { ErrorPanel } from "@/components/site/error-panel"
import { bigFileProblem, damagedFileProblem, wrongFileProblem, type Problem } from "@/lib/errors"
import { WaveformPlayer } from "./waveform-player"
import {
  computeWaveformPeaks,
  estimateCompressedBytes,
  formatBytes,
  formatDuration,
} from "./audio-utils"
import {
  BITRATE_PRESETS,
  DEFAULT_BITRATE,
  MAX_FILE_BYTES,
  MP3_BITRATES,
  type CompressedAudio,
  type DecodedAudio,
} from "./constants"

export function AudioCompressor() {
  const [problem, setProblem] = useState<Problem | null>(null)
  const [isDecoding, setIsDecoding] = useState(false)
  const [audio, setAudio] = useState<DecodedAudio | null>(null)
  const [bitrate, setBitrate] = useState(DEFAULT_BITRATE)
  const [isEncoding, setIsEncoding] = useState(false)
  const [encodeProgress, setEncodeProgress] = useState(0)
  const [compressed, setCompressed] = useState<CompressedAudio | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const workerRef = useRef<Worker | null>(null)
  // Tracks every blob URL we've ever created so unmount cleanup can revoke
  // all of them — a plain empty-dep effect closing over `audio`/`compressed`
  // would only ever see their initial `null` values, never the latest one.
  const objectUrlsRef = useRef<Set<string>>(new Set())

  const trackUrl = (url: string) => {
    objectUrlsRef.current.add(url)
    return url
  }

  const revokeUrl = (url: string | undefined) => {
    if (!url) return
    URL.revokeObjectURL(url)
    objectUrlsRef.current.delete(url)
  }

  useEffect(() => {
    return () => {
      workerRef.current?.terminate()
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const getAudioContext = () => {
    if (!audioContextRef.current) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      audioContextRef.current = new Ctor()
    }
    return audioContextRef.current
  }

  const handleFile = useCallback(async (file: File | undefined | null) => {
    if (!file) return
    setProblem(null)
    if (!file.type.startsWith("audio/") && !/\.(mp3|wav|m4a|aac|ogg|flac|webm)$/i.test(file.name)) {
      setProblem(wrongFileProblem(file, "audio file", "MP3, WAV, M4A, OGG and FLAC"))
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setProblem(bigFileProblem(file, formatBytes(file.size), formatBytes(MAX_FILE_BYTES), "Cut the recording into shorter pieces and compress them one at a time."))
      return
    }

    setIsDecoding(true)
    setCompressed(null)
    try {
      const arrayBuffer = await file.arrayBuffer()
      const ctx = getAudioContext()
      const buffer = await ctx.decodeAudioData(arrayBuffer.slice(0))
      const peaks = computeWaveformPeaks(buffer)
      const originalUrl = trackUrl(URL.createObjectURL(file))

      revokeUrl(audio?.originalUrl)
      revokeUrl(compressed?.url)

      setAudio({
        fileName: file.name,
        originalBytes: file.size,
        originalUrl,
        duration: buffer.duration,
        sampleRate: buffer.sampleRate,
        channels: buffer.numberOfChannels,
        left: buffer.getChannelData(0).slice(),
        right: buffer.numberOfChannels > 1 ? buffer.getChannelData(1).slice() : null,
        peaks,
      })
    } catch (err) {
      console.error("AUDIO_DECODE:", err)
      setProblem(damagedFileProblem(file, "recording", "Save it again as MP3 or WAV and choose that copy."))
    } finally {
      setIsDecoding(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audio, compressed])

  const handleCompress = () => {
    if (!audio) return
    setProblem(null)
    setIsEncoding(true)
    setEncodeProgress(0)

    if (!workerRef.current) {
      workerRef.current = new Worker(new URL("./encode-worker.ts", import.meta.url))
    }
    const worker = workerRef.current

    worker.onmessage = async (event: MessageEvent) => {
      const { type } = event.data
      if (type === "progress") {
        setEncodeProgress(event.data.value)
        return
      }
      if (type === "error") {
        console.error("AUDIO_ENCODE:", event.data.message)
        setProblem({
          kind: "broken",
          title: "The compression stopped halfway",
          detail: "Your original file is untouched. The browser gave up while making the smaller copy, usually because it ran short of memory.",
          tips: ["Close other tabs and apps, then try again.", "On a phone, a computer copes better with long recordings."],
          retry: true,
          code: "AUDIO-ENCODE",
        })
        setIsEncoding(false)
        return
      }
      if (type === "done") {
        // Definitely ArrayBuffer-backed (built in the worker via `new Uint8Array(n)`),
        // but TS's structural typing can't rule out SharedArrayBuffer without this assertion.
        const bytes = event.data.data as Uint8Array<ArrayBuffer>
        const blob = new Blob([bytes], { type: "audio/mpeg" })
        const url = trackUrl(URL.createObjectURL(blob))

        try {
          const ctx = getAudioContext()
          const arrayBuffer = await blob.arrayBuffer()
          const decoded = await ctx.decodeAudioData(arrayBuffer)
          const peaks = computeWaveformPeaks(decoded)

          revokeUrl(compressed?.url)
          setCompressed({ blob, url, bytes: blob.size, duration: decoded.duration, peaks, kbps: bitrate })
        } catch {
          // Even if re-decoding for a fresh waveform fails, the file itself is valid — fall back gracefully.
          revokeUrl(compressed?.url)
          setCompressed({ blob, url, bytes: blob.size, duration: audio.duration, peaks: audio.peaks, kbps: bitrate })
        }
        setIsEncoding(false)
        setEncodeProgress(1)
      }
    }

    // Deliberately NOT using a transfer list here: transferring would
    // detach audio.left/audio.right's buffers on the main thread, so
    // re-compressing the same file at a different bitrate (the whole
    // point of Step 2) would fail on the second click. A structured-clone
    // copy costs a little more but keeps the decoded audio reusable.
    worker.postMessage({
      channels: audio.channels,
      sampleRate: audio.sampleRate,
      kbps: bitrate,
      left: audio.left,
      right: audio.right,
    })
  }

  const handleDownload = () => {
    if (!compressed || !audio) return
    const baseName = audio.fileName.replace(/\.[^.]+$/, "")
    const a = document.createElement("a")
    a.href = compressed.url
    a.download = `${baseName}-compressed.mp3`
    document.body.appendChild(a)
    a.click()
    a.remove()
    toast.success("Compressed audio downloaded")
  }

  const estimatedBytes = audio ? estimateCompressedBytes(audio.duration, bitrate) : 0
  const reduction =
    audio && audio.originalBytes > 0 ? Math.max(0, 1 - estimatedBytes / audio.originalBytes) : 0
  const actualReduction =
    audio && compressed && audio.originalBytes > 0 ? Math.max(0, 1 - compressed.bytes / audio.originalBytes) : 0

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      {problem && <ErrorPanel problem={problem} onRetry={handleCompress} />}
      {/* Step 1 — Upload */}
      <div>
        <StepTitle n={1}>Upload your audio</StepTitle>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {audio ? (
          <div className="border border-border rounded-2xl p-5 bg-card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <FileAudio className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate">{audio.fileName}</p>
                <p className="text-sm text-muted-foreground">
                  {formatBytes(audio.originalBytes)} · {formatDuration(audio.duration)} ·{" "}
                  {audio.channels === 2 ? "Stereo" : "Mono"} · {audio.sampleRate.toLocaleString()} Hz
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-11 text-base font-semibold text-primary hover:underline shrink-0"
              >
                Replace
              </button>
            </div>
            <WaveformPlayer src={audio.originalUrl} peaks={audio.peaks} accent="muted" />
          </div>
        ) : (
          <DropZone
            title="Drop your audio here"
            hint={`or tap to choose it. MP3, WAV, M4A, OGG or FLAC, up to ${formatBytes(MAX_FILE_BYTES).replace(".0", "")}.`}
            busy={isDecoding && "Reading your audio…"}
            onPick={() => fileInputRef.current?.click()}
            onFile={handleFile}
          />
        )}
      </div>

      {/* Step 2 — Quality */}
      <div className={audio ? "" : "opacity-40 pointer-events-none"}>
        <StepTitle n={2}>Choose your quality</StepTitle>

        <div className="flex flex-wrap gap-2 mb-5">
          {BITRATE_PRESETS.map((preset) => (
            <button
              key={preset.kbps}
              onClick={() => setBitrate(preset.kbps)}
              className={`min-h-11 px-3.5 rounded-full text-sm font-semibold border transition-colors ${
                bitrate === preset.kbps
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {preset.label}
              <span className="text-muted-foreground font-normal"> · {preset.kbps} kbps</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 mb-2">
          <Gauge className="w-3.5 h-3.5 text-primary" />
          <span className="text-sm font-semibold text-foreground">Bitrate</span>
          <span className="text-sm text-muted-foreground ml-auto">{bitrate} kbps</span>
        </div>
        <input
          type="range"
          aria-label="Bitrate"
          min={0}
          max={MP3_BITRATES.length - 1}
          step={1}
          value={MP3_BITRATES.indexOf(bitrate as (typeof MP3_BITRATES)[number])}
          onChange={(e) => setBitrate(MP3_BITRATES[parseInt(e.target.value, 10)])}
          className="w-full accent-primary"
        />

        {audio && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 text-sm">
            <span className="text-muted-foreground">Estimated size</span>
            <span className="font-semibold text-foreground">
              ~{formatBytes(estimatedBytes)}
              {reduction > 0.02 && (
                <span className="text-moss font-medium"> · {Math.round(reduction * 100)}% smaller</span>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Step 3 — Compress & download */}
      <div className={audio ? "" : "opacity-40 pointer-events-none"}>
        <StepTitle n={3}>Compress &amp; compare</StepTitle>

        <button
          onClick={handleCompress}
          disabled={!audio || isEncoding}
          className="inline-flex items-center justify-center gap-2 bg-moss text-moss-foreground rounded-full pl-7 pr-6 py-4 text-base font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isEncoding ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Compressing… {Math.round(encodeProgress * 100)}%
            </>
          ) : (
            <>
              Compress audio
            </>
          )}
        </button>

        {isEncoding && (
          <div className="mt-4 h-1.5 rounded-full bg-muted overflow-hidden max-w-xs">
            <div
              className="h-full bg-primary transition-all duration-150"
              style={{ width: `${Math.max(4, encodeProgress * 100)}%` }}
            />
          </div>
        )}

        {compressed && audio && (
          <div className="mt-8 space-y-6">
            <div role="status">
              <p className="flex flex-wrap items-center gap-x-4 font-serif text-4xl leading-tight sm:text-5xl">
                <span className="text-muted-foreground">{formatBytes(audio.originalBytes)}</span>
                <ArrowRight aria-label="is now" className="h-7 w-7" />
                <span>{formatBytes(compressed.bytes)}</span>
              </p>
              <p className="mt-2 text-lg text-muted-foreground">
                {Math.round(actualReduction * 100)}% smaller at {compressed.kbps} kbps. Listen to both before you download.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Original</p>
                <WaveformPlayer src={audio.originalUrl} peaks={audio.peaks} accent="muted" />
              </div>
              <div>
                <p className="text-sm font-semibold text-primary mb-2">Compressed</p>
                <WaveformPlayer src={compressed.url} peaks={compressed.peaks} accent="primary" />
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-2 bg-moss text-moss-foreground rounded-full pl-7 pr-6 py-4 text-base font-semibold hover:opacity-90 transition-opacity"
              >
                <Download className="w-4 h-4" />
                Download the smaller MP3
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Everything happens in your browser. Nothing is uploaded anywhere.
      </p>
    </div>
  )
}
