import { CapacitorHttp } from "@capacitor/core";
export type StationId = "rockataka" | "sintezi" | "iridium" | "nevermind";
export type Quality = 128 | 96;


const STREAM_HOST = ["https://myradio24.org", ""].join("/");
const API_HOST = ["https://myradio24.com", ""].join("/");
const VK_HOST = ["https://vk.ru", ""].join("/");


export interface StationTheme {
  accent: string;
  accentAlt: string;
  glow: string;
  bgTint: string;
  badgeBg: string;
}

export interface StationConfig {
  id: StationId;
  shortName: string;
  name: string;
  tagline: string;
  genre: string;
  description: string;
  stream128: string;
  stream96?: string;
  statusUrl: string;
  tableUrl: string;
  vkUrl: string;
  siteUrl: string;
  theme: StationTheme;
}

const STREAM_HOST = "https://myradio24.org";
const API_HOST = "https://myradio24.com";
const VK_HOST = "https://vk.ru";

export const STATIONS: Record<StationId, StationConfig> = {
  rockataka: {
    id: "rockataka",
    shortName: "RA",
    name: "РОК АТАКА",
    tagline: "ФЛАГМАН ЭФИРА · 24/7",
    genre: "Русский и зарубежный рок · Новинки",
    description: "Мощный рок-эфир 24/7: проверенная временем классика, свежие релизы, панк и альтернатива без рекламы.",
    stream128: STREAM_HOST + "rockataka",
    stream96: STREAM_HOST + "rockataka_128",
    statusUrl: API_HOST + "users/rockataka/status.json",
    tableUrl: API_HOST + "ru/table/rockataka",
    vkUrl: VK_HOST + "clubrokataka",
    siteUrl: "https://rock-ataka.ru",
    theme: {
      accent: "#ff2a3c",
      accentAlt: "#ff7b00",
      glow: "rgba(255, 42, 60, 0.38)",
      bgTint: "radial-gradient(circle at 50% 0%, rgba(160, 15, 30, 0.38) 0%, #070508 72%)",
      badgeBg: "rgba(255, 42, 60, 0.16)",
    },
  },
  sintezi: {
    id: "sintezi",
    shortName: "SZ",
    name: "SiNTEZI",
    tagline: "ХИТЫ И ЭКСКЛЮЗИВЫ · 24/7",
    genre: "Современные хиты · Электроника · Миксы",
    description: "Актуальные треки, эксклюзивные ремиксы, сэмплированная музыка и стильный саунд круглосуточно.",
    stream128: STREAM_HOST + "sintezi",
    stream96: STREAM_HOST + "sintezi_128",
    statusUrl: API_HOST + "users/sintezi/status.json",
    tableUrl: API_HOST + "ru/table/sintezi",
    vkUrl: VK_HOST + "sintezimusic",
    siteUrl: "https://sintezi.ru",
    theme: {
      accent: "#6aaae8",
      accentAlt: "#9ac7f5",
      glow: "rgba(106, 170, 232, 0.38)",
      bgTint: "radial-gradient(circle at 50% 0%, rgba(45, 95, 155, 0.38) 0%, #07090f 72%)",
      badgeBg: "rgba(106, 170, 232, 0.18)",
    },
  },
  iridium: {
    id: "iridium",
    shortName: "IR",
    name: "IRIDIUM",
    tagline: "АТМОСФЕРА И РЕЛАКС · 24/7",
    genre: "Инструментал · Чилаут · Эмбиент",
    description: "Глубокая инструментальная музыка, атмосферный эмбиент и чилаут для работы, отдыха и ночных поездок.",
    stream128: STREAM_HOST + "iridium",
    statusUrl: API_HOST + "users/iridium/status.json",
    tableUrl: API_HOST + "ru/table/iridium",
    vkUrl: VK_HOST + "radio_iridium",
    siteUrl: "https://i-ridium.ru",
    theme: {
      accent: "#b5179e",
      accentAlt: "#d0a5ff",
      glow: "rgba(181, 23, 158, 0.42)",
      bgTint: "radial-gradient(circle at 50% 0%, rgba(114, 9, 183, 0.42) 0%, #06050d 72%)",
      badgeBg: "rgba(181, 23, 158, 0.18)",
    },
  },
  nevermind: {
    id: "nevermind",
    shortName: "NM",
    name: "NEVERMIND",
    tagline: "THE ROCK · 24/7",
    genre: "Классический рок · Хард-рок · Рок-н-ролл",
    description: "Настоящий драйв рок-н-ролла, золотые хиты хард-рока и гранжа в круглосуточном онлайн-эфире.",
    stream128: STREAM_HOST + "nevermind",
    statusUrl: API_HOST + "users/nevermind/status.json",
    tableUrl: API_HOST + "ru/table/nevermind",
    vkUrl: VK_HOST + "nevermindradio",
    siteUrl: "https://nevermind-radio.ru",
    theme: {
      accent: "#9238dd",
      accentAlt: "#6aaae8",
      glow: "rgba(146, 56, 221, 0.42)",
      bgTint: "radial-gradient(circle at 50% 0%, rgba(112, 42, 175, 0.42) 0%, #07050d 72%)",
      badgeBg: "rgba(146, 56, 221, 0.18)",
    },
  },
};

export const STATION_LIST: StationConfig[] = [
  STATIONS.rockataka,
  STATIONS.sintezi,
  STATIONS.iridium,
  STATIONS.nevermind,
];

export interface StatusSong {
  time?: string;
  song?: string;
  img?: string;
  songid?: string;
}

export interface RadioStatus {
  online?: number | string;
  kbps?: number;
  djname?: string;
  song?: string;
  artist?: string;
  songtitle?: string;
  title?: string;
  img?: string;
  cover?: string;
  listeners?: number | string;
  streams?: { mount?: string; kbps?: number | string; url?: string; format?: string }[];
  nextsongs?: StatusSong[];
  songs?: StatusSong[];
}

export async function fetchStatus(station: StationConfig): Promise<RadioStatus> {
  const url = `${station.statusUrl}?_=${Date.now()}`;
  try {
    const res = await CapacitorHttp.get({ url });
    if (res.data) {
      return (typeof res.data === "string" ? JSON.parse(res.data) : res.data) as RadioStatus;
    }
  } catch {
    /* fallback */
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`status ${res.status}`);
  return (await res.json()) as RadioStatus;
}

export function getTrackCover(status: RadioStatus | null): string | null {
  if (!status) return null;
  const raw =
    status.img ||
    status.cover ||
    (Array.isArray(status.songs) && status.songs[0]?.img) ||
    "";
  const clean = String(raw).trim();
  if (!clean || clean.includes("nocover") || clean.includes("no_cover")) return null;
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  return API_HOST + clean.replace(/^\/+/, "");
}

export function getStationStreamUrl(station: StationConfig, q: Quality): string {
  if (q === 96 && station.stream96) return station.stream96;
  return station.stream128;
}

export function parseTrack(s: RadioStatus, fallbackArtist: string): { title: string; artist: string } {
  let artist = (s.artist || "").trim();
  let title = (s.songtitle || "").trim();
  if ((!artist || !title) && s.song && s.song.includes(" - ")) {
    const i = s.song.indexOf(" - ");
    if (!artist) artist = s.song.slice(0, i).trim();
    if (!title) title = s.song.slice(i + 3).trim();
  }
  if (!title) title = (s.song || "").trim() || fallbackArtist;
  return { title, artist: artist || fallbackArtist };
}

export function isOnAir(status: RadioStatus | null): boolean {
  return status ? Number(status.online) === 1 : true;
}
