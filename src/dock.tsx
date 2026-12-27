import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUp, CircleQuestionMark, Download, GalleryHorizontalEnd, LayoutGrid, Pause, Play, SlidersVertical, UserRound } from "lucide-react";

import { FloatingLiquidDock, type FloatingLiquidDockItem } from "@/components/ui/doom-dock";

const ITEMS: FloatingLiquidDockItem[] = [
  { id: "shots", label: "Экраны", icon: <GalleryHorizontalEnd /> },
  { id: "sound", label: "Звук", icon: <SlidersVertical /> },
  { id: "features", label: "Возможности", icon: <LayoutGrid /> },
  { id: "faq", label: "Вопросы", icon: <CircleQuestionMark /> },
];

// Какой пункт дока горит, пока на экране этот раздел страницы.
const SECTIONS: Record<string, string> = { shots: "shots", sound: "sound", features: "features", new: "features", faq: "faq", download: "faq" };

const click = (selector: string) => document.querySelector<HTMLElement>(selector)?.click();

// Кнопки дока нажимают то, что уже есть на странице: ссылка на установщик, вход и музыка описаны в одном месте.
const RUN: Record<string, () => void> = {
  play: () => click("[data-play]"),
  download: () => click(".header .primary"),
  account: () => click("#accountBtn"),
  top: () => scrollTo(0, 0),
};

function Dock() {
  const [active, setActive] = useState("shots");
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const current = useRef("shots");
  const jump = useRef(0);

  // Во время перехода по нажатию страница пролетает мимо чужих разделов: пока она едет, пункт не меняем.
  const arrive = () => {
    clearTimeout(jump.current);
    jump.current = 0;
    setActive(current.current);
  };

  useEffect(() => {
    const spy = new IntersectionObserver((entries) => {
      const hit = entries.find((e) => e.isIntersecting);
      if (!hit) return;
      current.current = SECTIONS[hit.target.id];
      if (!jump.current) setActive(current.current);
    }, { rootMargin: "-45% 0px -55% 0px" });
    Object.keys(SECTIONS).forEach((id) => spy.observe(document.getElementById(id)!));

    // На первом экране док закрыл бы настроения, а разделы там есть в шапке.
    const hero = new IntersectionObserver(([e]) => {
      setShown(!e.isIntersecting);
      document.documentElement.classList.toggle("docked", !e.isIntersecting);
    }, { rootMargin: "0px 0px -60% 0px" });
    hero.observe(document.querySelector(".hero")!);

    const onPlay = (e: Event) => setPlaying((e as CustomEvent<boolean>).detail);
    addEventListener("rx:play", onPlay);
    addEventListener("scrollend", arrive);
    return () => {
      spy.disconnect();
      hero.disconnect();
      removeEventListener("rx:play", onPlay);
      removeEventListener("scrollend", arrive);
    };
  }, []);

  return (
    <div className="dock" data-shown={shown} inert={!shown}>
      <FloatingLiquidDock
        aria-label="Быстрая навигация"
        items={ITEMS}
        actions={[
          { id: "play", label: playing ? "Пауза" : "Послушать", icon: playing ? <Pause /> : <Play /> },
          { id: "download", label: "Скачать", icon: <Download /> },
          { id: "account", label: "Аккаунт", icon: <UserRound /> },
          { id: "top", label: "Наверх", icon: <ArrowUp /> },
        ]}
        activeId={active}
        fluidColor="rose"
        // Щелчки дока звучали бы поверх музыки и при простой прокрутке страницы.
        sound={false}
        // Колесо над доком прокручивает страницу, а не переключает разделы.
        onWheel={() => {}}
        onNavigate={(item) => {
          setActive(item.id);
          clearTimeout(jump.current);
          jump.current = window.setTimeout(arrive, 1500);
          document.getElementById(item.id)!.scrollIntoView();
        }}
        onAction={(action) => RUN[action.id]()}
      />
    </div>
  );
}

createRoot(document.body.appendChild(document.createElement("div"))).render(<Dock />);
