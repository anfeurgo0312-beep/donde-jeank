"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Film, Play } from "lucide-react";
import type { MediaVideo } from "@/types";
import { videos, youtube } from "@/data/restaurant";
import { YouTubeIcon } from "@/components/icons/SocialIcons";
import SectionHeading from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageContext";

const embedUrl = (id: string, autoplay: boolean) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1${autoplay ? "&autoplay=1" : ""}`;

const thumbnailUrl = (v: MediaVideo) =>
  v.provider === "youtube" && v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg` : v.poster;

/* ------------------------------------------------------------
 * Reproductor: YouTube (iframe lazy) o archivo propio (<video>)
 * ---------------------------------------------------------- */
function Player({ video, autoplay }: { video: MediaVideo; autoplay: boolean }) {
  const { t, tr } = useLanguage();
  const isShort = video.kind === "short";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl shadow-brand-orange/10",
        isShort ? "mx-auto aspect-[9/16] w-full max-w-[360px]" : "aspect-video w-full",
      )}
    >
      {video.provider === "youtube" && video.youtubeId ? (
        <iframe
          key={video.id}
          src={embedUrl(video.youtubeId, autoplay)}
          title={t.videos.iframeTitle(tr(video.title))}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : video.provider === "file" && video.src ? (
        <video
          key={video.id}
          src={video.src}
          poster={video.poster}
          controls
          playsInline
          preload="none"
          autoPlay={autoplay}
          className="absolute inset-0 h-full w-full object-contain"
        >
          {t.videos.unsupported}
        </video>
      ) : (
        <div className="absolute inset-0 grid place-items-center text-sm text-white/40">{t.videos.unavailable}</div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------
 * Miniatura para la lista de videos / Shorts
 * ---------------------------------------------------------- */
function VideoThumb({ video, active, onSelect }: { video: MediaVideo; active: boolean; onSelect: () => void }) {
  const { t, tr } = useLanguage();
  const thumb = thumbnailUrl(video);
  const isShort = video.kind === "short";

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={t.videos.play(tr(video.title))}
      className={cn(
        "group shrink-0 snap-start text-left",
        isShort ? "w-36 sm:w-40" : "w-64 sm:w-72",
      )}
    >
      <span
        className={cn(
          "relative block overflow-hidden rounded-2xl border bg-brand-surface transition-all",
          isShort ? "aspect-[9/16]" : "aspect-video",
          active ? "border-brand-orange ring-2 ring-brand-orange/40" : "border-white/10 group-hover:border-white/30",
        )}
      >
        {thumb ? (
          <Image
            src={thumb}
            alt=""
            fill
            sizes={isShort ? "160px" : "288px"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Film className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-white/30" aria-hidden="true" />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" aria-hidden="true" />
        <span
          className={cn(
            "absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-all",
            active ? "bg-brand-orange text-black" : "bg-black/60 text-white group-hover:bg-brand-orange group-hover:text-black",
          )}
          aria-hidden="true"
        >
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>
        {video.label && (
          <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-orange">
            {active ? t.videos.playing : tr(video.label)}
          </span>
        )}
      </span>
      <span className="mt-2 line-clamp-2 block text-sm font-semibold text-white">{tr(video.title)}</span>
    </button>
  );
}

/* ------------------------------------------------------------
 * Sección
 * ---------------------------------------------------------- */
export default function YouTubeSection() {
  const { t, tr } = useLanguage();
  const [activeId, setActiveId] = useState(videos[0]?.id);
  const [userSelected, setUserSelected] = useState(false);
  const active = videos.find((v) => v.id === activeId) ?? videos[0];

  const longVideos = videos.filter((v) => v.kind === "video");
  const shorts = videos.filter((v) => v.kind === "short");

  const select = (id: string) => {
    setActiveId(id);
    setUserSelected(true);
    document.getElementById("videos-player")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section id="videos" className="section relative overflow-hidden">
      <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-brand-orange/15 blur-[120px]" aria-hidden="true" />

      <div className="container relative">
        <SectionHeading
          eyebrow={t.videos.eyebrow}
          title={<>{tr(youtube.title)} <span className="text-gradient-fire">{tr(youtube.titleHighlight)}</span></>}
          description={tr(youtube.description)}
        />

        {active ? (
          <div className="grid items-center gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
            <div id="videos-player">
              <Player video={active} autoplay={userSelected} />
            </div>

            <div>
              {active.label && (
                <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-orange/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-orange">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
                  {tr(active.label)}
                </span>
              )}
              <h3 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">{tr(active.title)}</h3>
              <p className="mt-4 text-lg leading-relaxed text-brand-muted">{tr(active.description)}</p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <a
                  href={youtube.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#FF0000] px-7 font-bold uppercase tracking-wide text-white transition-all hover:bg-[#CC0000] active:scale-[0.97]"
                >
                  <YouTubeIcon className="h-5 w-5" />
                  {t.videos.channel}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-3 text-sm text-white/40">
                {youtube.channelName} · {youtube.channelHandle}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <a
              href={youtube.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center gap-2 rounded-full bg-[#FF0000] px-7 font-bold uppercase tracking-wide text-white hover:bg-[#CC0000]"
            >
              <YouTubeIcon className="h-5 w-5" /> Ver canal en YouTube
            </a>
          </div>
        )}

        {/* Lista: solo aparece cuando hay más de un video */}
        {videos.length > 1 && (
          <div className="mt-14 space-y-10">
            {longVideos.length > 0 && (
              <div>
                <h3 className="mb-4 font-display text-2xl uppercase tracking-wide text-brand-muted">{t.videos.more}</h3>
                <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:thin] sm:mx-0 sm:px-0">
                  {longVideos.map((v) => (
                    <VideoThumb key={v.id} video={v} active={v.id === active?.id} onSelect={() => select(v.id)} />
                  ))}
                </div>
              </div>
            )}
            {shorts.length > 0 && (
              <div>
                <h3 className="mb-4 font-display text-2xl uppercase tracking-wide text-brand-muted">Shorts</h3>
                <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:thin] sm:mx-0 sm:px-0">
                  {shorts.map((v) => (
                    <VideoThumb key={v.id} video={v} active={v.id === active?.id} onSelect={() => select(v.id)} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
