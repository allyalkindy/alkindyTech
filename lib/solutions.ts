import { QrCode, AudioLines, Clapperboard, Youtube, BookOpen, GraduationCap, Grid3X3, type LucideIcon } from "lucide-react";

export interface Solution {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  status: "live" | "coming-soon";
  href: string;
}

export const solutions: Solution[] = [
  {
    slug: "codeme",
    title: "codeMe",
    tagline: "Keep a goal, one square a day",
    description:
      "Name something you want to do every day, mark it when it's done, and watch your year fill in with green. Keep several streaks, on any device, and put it on your home screen like an app.",
    icon: Grid3X3,
    status: "live",
    href: "/solutions/codeme",
  },
  {
    slug: "sticker-generator",
    title: "Sticker Generator",
    tagline: "Logo + link, one clean sticker",
    description:
      "Upload a logo, paste a link, and get a print-ready QR sticker, with the logo on the left and the code on the right. Downloads instantly as a PDF.",
    icon: QrCode,
    status: "live",
    href: "/solutions/sticker-generator",
  },
  {
    slug: "audio-compressor",
    title: "Audio Compressor",
    tagline: "Smaller files, same sound",
    description:
      "Upload an audio file and compress it with the real LAME MP3 encoder. Pick your quality, hear the before and after yourself, then download.",
    icon: AudioLines,
    status: "live",
    href: "/solutions/audio-compressor",
  },
  {
    slug: "mp3-to-mp4",
    title: "MP3 to MP4",
    tagline: "Audio + image, one video",
    description:
      "Upload an audio file and a background image and get a real MP4 video in H.264 and AAC, encoded entirely in your browser. Perfect for YouTube, podcasts, and Reels.",
    icon: Clapperboard,
    status: "live",
    href: "/solutions/mp3-to-mp4",
  },
  {
    slug: "youtube-listener",
    title: "YouTube Listener",
    tagline: "Paste a link, lock your phone, keep listening",
    description:
      "Paste a YouTube link and listen to the audio with real lock-screen controls: play, pause and seek from your phone's lock screen. Audio streams progressively, nothing is downloaded in full.",
    icon: Youtube,
    status: "live",
    href: "/solutions/youtube-listener",
  },
  {
    slug: "pdf-reader",
    title: "PDF Reader",
    tagline: "Read it like an actual book",
    description:
      "Upload a PDF and read it with a real page-turn animation: a two-page spread on a wide screen, one page at a time on your phone. Stays on your device; refresh and your page is still there.",
    icon: BookOpen,
    status: "live",
    href: "/solutions/pdf-reader",
  },
  {
    slug: "study-notes",
    title: "YouTube Study Notes",
    tagline: "Watch the lecture, get the notes",
    description:
      "Paste a YouTube link and get the notes a top student would write: key ideas by topic, definitions, highlights and revision questions linked to the video. Then study them as flashcards that come back when you need them.",
    icon: GraduationCap,
    status: "live",
    href: "/solutions/study-notes",
  },
];
