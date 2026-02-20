import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

declare global {
  interface Window {
    YT: { Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer }
    onYouTubeIframeAPIReady: () => void
  }
}

interface YTPlayer {
  playVideo: () => void
  pauseVideo: () => void
  loadVideoById: (videoId: string) => void
  destroy: () => void
}

const PLAYLIST = [
  { id: "0pcgV3eJyms", title: "BGM 1", videoId: "0pcgV3eJyms" },
  { id: "TFZOIueIBmU", title: "BGM 2", videoId: "TFZOIueIBmU" },
]

type Track = (typeof PLAYLIST)[number]

export function BgmBar() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [showPlaylist, setShowPlaylist] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<Track>(PLAYLIST[0])
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayer | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return

    const createPlayer = () => {
      if (!containerRef.current || !window.YT?.Player) return
      playerRef.current = new window.YT.Player(containerRef.current as HTMLElement, {
        videoId: PLAYLIST[0].videoId,
        width: 1,
        height: 1,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: { onReady: () => {} },
      })
    }

    if (window.YT?.Player) {
      createPlayer()
    } else {
      window.onYouTubeIframeAPIReady = () => createPlayer()
      const tag = document.createElement("script")
      tag.src = "https://www.youtube.com/iframe_api"
      const firstScript = document.getElementsByTagName("script")[0]
      firstScript?.parentNode?.insertBefore(tag, firstScript)
    }

    return () => {
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [])

  const toggle = () => {
    const player = playerRef.current
    if (!player?.playVideo) {
      if (!isPlaying) setIsPlaying(true)
      return
    }
    if (isPlaying) {
      player.pauseVideo()
    } else {
      player.playVideo()
    }
    setIsPlaying(!isPlaying)
  }

  const playTrack = (track: Track) => {
    const player = playerRef.current
    setCurrentTrack(track)
    if (player?.loadVideoById) {
      player.loadVideoById(track.videoId)
      player.playVideo()
      setIsPlaying(true)
    }
  }

  return (
    <div className="relative border-b bg-muted/50 py-2 px-4">
      <div
        className={cn(
          "flex items-center justify-center gap-2"
        )}
      >
        <div
          ref={containerRef}
          className="absolute w-px h-px overflow-hidden opacity-0 pointer-events-none"
          aria-hidden
        />
        <Button
          variant="outline"
          size="sm"
          onClick={toggle}
          className="gap-2"
          aria-label={isPlaying ? "BGM 일시정지" : "BGM 재생"}
        >
          {isPlaying ? (
            <>
              <span>⏸</span>
              <span>BGM 끄기</span>
            </>
          ) : (
            <>
              <span>▶</span>
              <span>BGM</span>
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowPlaylist((v) => !v)}
          className="gap-2"
          aria-label="플레이리스트"
        >
          <span>📋</span>
          <span>플레이리스트</span>
        </Button>
      </div>
      {showPlaylist && (
        <div className="mt-2 mx-auto max-w-md rounded-md border bg-background p-3 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground mb-2">재생 목록</p>
          <ul className="space-y-1">
            {PLAYLIST.map((track) => {
              const isActive = currentTrack.id === track.id
              return (
                <li
                  key={track.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => playTrack(track)}
                  onKeyDown={(e) => e.key === "Enter" && playTrack(track)}
                  className={cn(
                    "flex items-center gap-2 rounded px-2 py-1.5 text-sm cursor-pointer transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                >
                  <span>{isActive && isPlaying ? "🔊" : "▶"}</span>
                  <span>{track.title}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
