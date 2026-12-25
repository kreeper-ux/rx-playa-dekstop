import { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";

import { ArcGallery, type ArcItem } from "@/components/ui/arc-gallery";
import "./gallery.css";

const SCREENS: ArcItem[] = [
  { title: "Главная", caption: "Волна, быстрые миксы и исполнители сразу после запуска.", image: "home" },
  { title: "Сейчас играет", caption: "Обложка и текст, который подсвечивается вместе с песней.", image: "nowplaying" },
  { title: "Эквалайзер", caption: "Десять полос, пресеты и плавные переходы между треками.", image: "equalizer" },
  { title: "Медиатека", caption: "Любимое, файлы с компьютера и недавние треки.", image: "library" },
  { title: "Моя волна", caption: "Настроение и жанр меняются одним нажатием.", image: "wave" },
].map((s) => ({ ...s, image: `assets/gallery/${s.image}.webp`, href: `#shot-${s.image}` }));

function Screens() {
  const box = useRef<HTMLDivElement>(null);

  // Галерея забирает колесо себе, и страница застряла бы на этом разделе. Поэтому обычная прокрутка листает
  // страницу и заодно подталкивает ленту, а горизонтальный жест тачпада управляет только лентой.
  useEffect(() => {
    const el = box.current!;
    const onWheel = (e: WheelEvent) => {
      if (!e.isTrusted || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.stopPropagation();
      if (!e.ctrlKey) e.target!.dispatchEvent(new WheelEvent("wheel", { deltaX: e.deltaY * 0.7, deltaMode: e.deltaMode, bubbles: true }));
    };
    el.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => el.removeEventListener("wheel", onWheel, { capture: true });
  }, []);

  return (
    <div ref={box}>
      <ArcGallery
        items={SCREENS}
        ratio={1.6}
        parallax={0.55}
        accent="#f7f7f8"
        ink="#a9a9b2"
        titleWeight={700}
        captionWeight={500}
        cursor={<span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-[14px] font-bold text-[#0b0b0d]">Открыть</span>}
      >
        <div className="absolute inset-x-0 top-0 mx-auto w-[min(1320px,100%-40px)] pt-[max(84px,11svh)]">
          <h2>
            Посмотрите вблизи.{" "}
            <span className="text-[#83838d] pointer-coarse:hidden">Листайте или тяните.</span>
            <span className="hidden text-[#83838d] pointer-coarse:inline">Листайте пальцем.</span>
          </h2>
        </div>
      </ArcGallery>
    </div>
  );
}

// Без WebGL2 или с отключёнными анимациями лента не листается: тогда на странице остаётся обычная сетка снимков.
const host = document.getElementById("gallery");
if (host && document.createElement("canvas").getContext("webgl2") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  createRoot(host).render(<Screens />);
}
