import { initApp } from "@freeappstore/sdk";
import { Modal, type NavItem, Shell, useSetting, useToast } from "@freeappstore/sdk/ui";
import { type ReactNode, useEffect, useState } from "react";
import { type Music, playMusic, setSound, soundOn, stopMusic } from "./lib/sound";
import { Altar } from "./screens/Altar";
import { MyBuddha } from "./screens/MyBuddha";
import { Practice } from "./screens/Practice";
import { Prayers } from "./screens/Prayers";
import { Sayings } from "./screens/Sayings";
import { Choice, Icon } from "./ui";

export const fas = initApp({ appId: "buddha-altar" });

const NAV: NavItem[] = [
  { label: "Altar", href: "/", title: "Buddha Altar", icon: <Icon name="altar" /> },
  { label: "Buddha", href: "/buddha", title: "My Buddha — Buddha Altar", icon: <Icon name="buddha" /> },
  { label: "Chants", href: "/prayers", title: "Chants — Buddha Altar", icon: <Icon name="prayers" /> },
  { label: "Practice", href: "/practice", title: "Practice — Buddha Altar", icon: <Icon name="practice" /> },
  { label: "Sayings", href: "/sayings", title: "Sayings — Buddha Altar", icon: <Icon name="sayings" /> },
];

const SCREENS: Record<string, () => ReactNode> = { "/": Altar, "/buddha": MyBuddha, "/prayers": Prayers, "/practice": Practice, "/sayings": Sayings };

// Sitting had an address of its own before it moved under Practice.
if (window.location.pathname === "/sit") window.history.replaceState(null, "", "/practice/sit");

const ABOUT =
  "A quiet altar to keep on your phone. Choose how your Buddha is shown, light a candle and incense, offer flowers and water, chant, turn a prayer wheel, move the beads, and sit. " +
  "Your altar and your own prayer stay on this device. The pictures, bells and music were made for this app. The chants to sing along with are real recordings, shared freely by monks, temples and lay people who are named beside each one; they play over the internet. " +
  "Sayings are quoted from F. Max Müller’s Dhammapada and V. Fausböll’s Sutta-Nipata (1881, public domain). " +
  "The verses in Chants are traditional, with plain English by this app unless a translator is named. Buddhist traditions differ, so follow your own teacher or temple where they do. " +
  "Free on https://freeappstore.online.";

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const navigate = (href: string) => {
    window.history.pushState(null, "", href);
    // Tells the open screen too, so tapping its own tab goes back to its start.
    window.dispatchEvent(new PopStateEvent("popstate"));
  };
  const Screen = SCREENS[`/${path.split("/")[1] ?? ""}`] ?? Altar;

  return (
    <Shell
      app={fas}
      appName="Buddha Altar"
      nav={NAV}
      navPlacement="bottom"
      onNavigate={navigate}
      about={ABOUT}
      settings={[
        { key: "sound", label: "Sound", type: "toggle", default: true },
        { key: "volume", label: "Volume", type: "slider", default: 80, min: 0, max: 100, step: 5 },
        { key: "incenseMinutes", label: "Minutes the incense burns", type: "slider", default: 15, min: 5, max: 60, step: 5 },
      ]}
      headerActions={<MusicButton />}
    >
      <SoundSettings />
      {/* Every screen lives in the space between the top bar and the tabs, so the page itself never
          scrolls. Only at very large text sizes can this box scroll, so nothing is ever cut off. */}
      <div className="relative min-h-0 flex-[1_1_0px]">
        <div className="absolute inset-0 overflow-y-auto overscroll-contain p-2 sm:p-4">
          <Screen />
        </div>
      </div>
    </Shell>
  );
}

/** Passes the sound settings to the player, which lives outside React. */
function SoundSettings() {
  const [on] = useSetting<boolean>("sound");
  const [volume] = useSetting<number>("volume");
  useEffect(() => setSound(on !== false, (volume ?? 80) / 100), [on, volume]);
  return null;
}

const MUSIC: { value: Music; label: string }[] = [
  { value: "off", label: "Silence" },
  { value: "bowls", label: "Singing bowls" },
  { value: "strings", label: "Soft strings" },
  { value: "rain", label: "Rain and a far bell" },
];

function MusicButton() {
  const [open, setOpen] = useState(false);
  const [music, setMusic] = useState<Music>("off");
  const [sound] = useSetting<boolean>("sound");
  const toast = useToast();
  useEffect(() => {
    // Music under a chant would pull the singer off the note.
    const quiet = () => {
      stopMusic();
      setMusic("off");
    };
    window.addEventListener("chant-begins", quiet);
    return () => {
      window.removeEventListener("chant-begins", quiet);
      stopMusic();
    };
  }, []);
  useEffect(() => {
    if (sound === false) setMusic("off");
  }, [sound]);

  const choose = (m: Music) => {
    if (m !== "off" && !soundOn()) {
      toast.show("Sound is off. You can turn it on in Settings.", { variant: "info" });
      return;
    }
    playMusic(m);
    setMusic(m);
  };

  return (
    <>
      <button
        type="button"
        aria-label={music === "off" ? "Music" : "Music, playing"}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`flex size-[44px] cursor-pointer items-center justify-center rounded-full hover:text-accent focus-visible:outline-2 focus-visible:outline-accent ${music === "off" ? "text-ink" : "bg-accent-soft text-accent-deep"}`}
      >
        <Icon name="music" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Music">
        <Choice legend="Play" hideLegend name="music" value={music} options={MUSIC} onChange={choose} />
      </Modal>
    </>
  );
}
