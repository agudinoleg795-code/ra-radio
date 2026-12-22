import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  fetchStatus,
  getStationStreamUrl,
  getTrackCover,
  
  
  parseTrack,
  STATIONS,
  type Quality,
  type RadioStatus,
  type StationConfig,
  type StationId,
  type StatusSong,
} from "./lib/radio";
  import { MediaSession } from "@jofr/capacitor-media-session";


export type Tab = "player" | "ether" | "info";
export type SleepGoal = { kind: "time"; endAt: number } | { kind: "track"; initialSong: string } | null;

interface RadioCtx {
  tab: Tab;
  setTab: (t: Tab) => void;
  stationId: StationId;
  station: StationConfig;
  setStation: (id: StationId) => void;
  playing: boolean;
  connecting: boolean;
  togglePlay: () => void;
  stop: () => void;
  quality: Quality;
  setQuality: (q: Quality) => void;
  volume: number;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  status: RadioStatus | null;
  track: { title: string; artist: string };
  history: StatusSong[];
  playbackError: string | null;
  sleep: SleepGoal;
  sleepRemaining: number;
  armSleepMins: (m: number) => void;
  armSleepTrack: () => void;
  cancelSleep: () => void;
}

const Ctx = createContext<RadioCtx | null>(null);
const LS_VOL = "ra_radio_vol_v1";
const LS_STATION = "ra_radio_station_v1";

export function RadioProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<Tab>("player");
  const [stationId, setStationIdState] = useState<StationId>(() => {
    const saved = localStorage.getItem(LS_STATION) as StationId | null;
    return saved && STATIONS[saved] ? saved : "rockataka";
  });

  const station = STATIONS[stationId];

  const [playing, setPlaying] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [quality, setQualityState] = useState<Quality>(128);
  const [volume, setVolumeState] = useState(() => {
    const v = parseFloat(localStorage.getItem(LS_VOL) || "0.85");
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.85;
  });
  const [status, setStatus] = useState<RadioStatus | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [sleep, setSleep] = useState<SleepGoal>(null);
  const [sleepRemaining, setSleepRemaining] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intentRef = useRef(false);
  const lastVolRef = useRef(volume || 0.85);
  const retryRef = useRef(0);
  const stationRef = useRef(station);
  const qualityRef = useRef(quality);

  stationRef.current = station;
  qualityRef.current = quality;

  if (!audioRef.current && typeof Audio !== "undefined") {
    const a = new Audio();
    a.preload = "none";
    
    audioRef.current = a;
  }

    const startStream = useCallback(async (st: StationConfig, q: Quality) => {
    const a = audioRef.current;
    if (!a) return;
    intentRef.current = true;
    setPlaybackError(null);
    setConnecting(true);

    const effectiveQ: Quality = q === 96 && !st.stream96 ? 128 : q;
    if (effectiveQ !== q) setQualityState(128);

    let streamToPlay = getStationStreamUrl(st, effectiveQ);

    try {
      const freshStatus = await fetchStatus(st);
      if (!intentRef.current) return;
      setStatus(freshStatus);
      const found =
        freshStatus.streams?.find((s) => Number(s.kbps) === effectiveQ && s.url)?.url ||
        freshStatus.streams?.find((s) => s.url)?.url;
      if (found) {
        streamToPlay = found.startsWith("//") ? `https:${found}` : found;
      }
    } catch {
      /* fallback to default url */
    }

    if (!intentRef.current) return;
    a.pause();
    a.src = streamToPlay;
    a.load();
    a.play().catch(() => {
      if (!intentRef.current) return;
      setConnecting(false);
      setPlaying(false);
      setPlaybackError("Не удалось подключиться к потоку");
    });
  }, []);

  const stop = useCallback(() => {
    const a = audioRef.current;
    intentRef.current = false;
    retryRef.current = 0;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    setPlaying(false);
    setConnecting(false);
    setPlaybackError(null);
  }, []);

  const togglePlay = useCallback(() => {
    if (playing || connecting) {
      stop();
    } else {
      startStream(stationRef.current, qualityRef.current);
    }
  }, [playing, connecting, startStream, stop]);

  const setStation = useCallback(
    (id: StationId) => {
      const nextSt = STATIONS[id];
      if (!nextSt || id === stationRef.current.id) return;
      setStationIdState(id);
      localStorage.setItem(LS_STATION, id);
      setStatus(null);
      setPlaybackError(null);

      const nextQ: Quality = qualityRef.current === 96 && !nextSt.stream96 ? 128 : qualityRef.current;
      setQualityState(nextQ);

      if (intentRef.current || playing || connecting) {
        startStream(nextSt, nextQ);
      }
    },
    [playing, connecting, startStream]
  );

  const setQuality = useCallback(
    (q: Quality) => {
      const st = stationRef.current;
      const targetQ: Quality = q === 96 && !st.stream96 ? 128 : q;
      if (targetQ === qualityRef.current) return;
      setQualityState(targetQ);
      if (intentRef.current || playing || connecting) {
        startStream(st, targetQ);
      }
    },
    [playing, connecting, startStream]
  );

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onPlaying = () => {
      retryRef.current = 0;
      setConnecting(false);
      setPlaying(true);
      setPlaybackError(null);
    };
    const onWaiting = () => {
      if (intentRef.current) setConnecting(true);
    };
    const onPause = () => {
      if (!intentRef.current) {
        setPlaying(false);
        setConnecting(false);
      }
    };
    const onError = () => {
      if (!intentRef.current) return;
      if (retryRef.current < 2) {
        retryRef.current += 1;
        setTimeout(() => {
          if (intentRef.current) startStream(stationRef.current, qualityRef.current);
        }, 1200);
        return;
      }
      setConnecting(false);
      setPlaying(false);
      setPlaybackError("Обрыв соединения с сервером");
    };
    a.addEventListener("playing", onPlaying);
    a.addEventListener("waiting", onWaiting);
    a.addEventListener("pause", onPause);
    a.addEventListener("error", onError);
    return () => {
      a.removeEventListener("playing", onPlaying);
      a.removeEventListener("waiting", onWaiting);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("error", onError);
    };
  }, [startStream]);

  useEffect(() => {
    const a = audioRef.current;
    if (a) a.volume = volume;
  }, [volume]);

  const setVolume = useCallback((v: number) => {
    const cl = Math.min(1, Math.max(0, v));
    setVolumeState(cl);
    if (cl > 0.02) lastVolRef.current = cl;
    localStorage.setItem(LS_VOL, String(cl));
  }, []);

  const toggleMute = useCallback(() => {
    setVolume(volume > 0 ? 0 : lastVolRef.current || 0.85);
  }, [volume, setVolume]);

  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const s = await fetchStatus(station);
        if (alive) setStatus(s);
      } catch {
        /* ignore */
      }
    };
    void poll();
    const id = setInterval(() => void poll(), 12000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [station]);

  const track = status
    ? parseTrack(status, `${station.name} · Эфир 24/7`)
    : { title: station.name, artist: station.genre };

  const history = status?.songs || [];

    useEffect(() => {
    const cover = getTrackCover(status);
    const artwork = cover
      ? [{ src: cover, sizes: "512x512", type: "image/jpeg" }]
      : [];

    MediaSession.setMetadata({
      title: track.title,
      artist: `${station.name} · ${track.artist}`,
      album: "RA Radio Network",
      artwork,
    }).catch(() => {});

    MediaSession.setPlaybackState({
      playbackState: playing ? "playing" : "paused",
    }).catch(() => {});

    MediaSession.setActionHandler({ action: "play" }, () => {
      startStream(stationRef.current, qualityRef.current);
    }).catch(() => {});

    MediaSession.setActionHandler({ action: "pause" }, () => {
      stop();
    }).catch(() => {});

    MediaSession.setActionHandler({ action: "stop" }, () => {
      stop();
    }).catch(() => {});
  }, [track.title, track.artist, station.name, status, playing, startStream, stop]);

  const armSleepMins = useCallback((m: number) => {
    setSleep({ kind: "time", endAt: Date.now() + m * 60_000 });
    setSleepRemaining(m * 60);
  }, []);

  const armSleepTrack = useCallback(() => {
    setSleep({ kind: "track", initialSong: status?.song || track.title });
    setSleepRemaining(0);
  }, [status?.song, track.title]);

  const cancelSleep = useCallback(() => {
    setSleep(null);
    setSleepRemaining(0);
  }, []);

  useEffect(() => {
    if (!sleep) return;
    if (sleep.kind === "time") {
      const tick = () => {
        const left = Math.max(0, Math.round((sleep.endAt - Date.now()) / 1000));
        setSleepRemaining(left);
        if (left <= 0) {
          stop();
          setSleep(null);
        }
      };
      tick();
      const id = setInterval(tick, 1000);
      return () => clearInterval(id);
    }
    const cur = status?.song || track.title;
    if (cur && sleep.initialSong && cur !== sleep.initialSong) {
      stop();
      setSleep(null);
    }
  }, [sleep, status?.song, track.title, stop]);

  return (
    <Ctx.Provider
      value={{
        tab,
        setTab,
        stationId,
        station,
        setStation,
        playing,
        connecting,
        togglePlay,
        stop,
        quality,
        setQuality,
        volume,
        setVolume,
        toggleMute,
        status,
        track,
        history,
        playbackError,
        sleep,
        sleepRemaining,
        armSleepMins,
        armSleepTrack,
        cancelSleep,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useRadio() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRadio must be inside RadioProvider");
  return v;
}
