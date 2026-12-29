"use client";

import { useEffect, useRef, useState } from "react";

const COLS = 7;
const PER_COL = 6;

// 사진을 열마다 다르게 섞어 일곱 줄로 나눕니다 (옆 줄과 같은 사진이 나란히 놓이지 않도록)
function buildColumns(images) {
  const n = images.length;
  return Array.from({ length: COLS }, (_, c) =>
    Array.from({ length: PER_COL }, (_, k) => images[(c * 5 + k * 2 + (c % 2)) % n])
  );
}

export default function GalleryStage({ images }) {
  const stageRef = useRef(null);
  const planeRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(-1); // 라이트박스에 열린 사진 번호
  const columns = buildColumns(images);

  // 마우스를 따라 판이 기울고, 스크롤하면 판이 커지며 사라집니다
  useEffect(() => {
    const stage = stageRef.current;
    const plane = planeRef.current;
    if (!stage || !plane) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, p = 0, raf = 0;
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onLeave = () => { tx = 0; ty = 0; };
    const onScroll = () => {
      const h = stage.offsetHeight || 1;
      p = Math.min(1, Math.max(0, window.scrollY / (h * 0.75)));
    };
    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      plane.style.setProperty("--rx", `${8 - cy * 7}deg`);
      plane.style.setProperty("--ry", `${cx * -9}deg`);
      plane.style.setProperty("--s", `${1 + p * 0.55}`);
      stage.style.setProperty("--fade", `${1 - p}`);
      raf = requestAnimationFrame(tick);
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // 라이트박스: 방향키, ESC
  useEffect(() => {
    if (open < 0) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(-1);
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + images.length) % images.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, images.length]);

  return (
    <>
      <section ref={stageRef} className={`g-stage${paused ? " paused" : ""}`} aria-label="ICHRD 활동 사진 모음">
        <div className="g-plane" ref={planeRef} aria-hidden="true">
          {columns.map((col, c) => (
            <div key={c} className="g-col" style={{ "--i": c, "--dur": `${70 + (c % 4) * 14}s` }}>
              <div className={`g-track ${c % 2 ? "down" : "up"}`}>
                {[0, 1].map((dup) => (
                  <div key={dup} className="g-set">
                    {col.map((img, k) => (
                      <img key={k} src={img.src} alt="" loading={dup ? "lazy" : "eager"} decoding="async" draggable="false" />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="g-center">
          <h1 className="sr-only">ICHRD 갤러리</h1>
          <a href="#open" className="g-btn">ICHRD 갤러리 열기</a>
        </div>
        <button type="button" className="g-pause" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>
          <span className="g-pause-icon" aria-hidden="true">{paused ? "▶" : "❙❙"}</span>
          {paused ? "움직임 재생" : "움직임 멈추기"}
        </button>
        <p className="g-hint">마우스를 움직여 둘러보고, 스크롤해서 열어보세요</p>
      </section>

      <section id="open" className="section g-open">
        <div className="container">
          <p className="eyebrow">Gallery</p>
          <h2>창의인재개발연구소의 활동을 사진으로 만나보세요</h2>
          <p className="lead">포럼, 학술대회, 워크숍 현장과 연구소가 펴낸 책을 모았습니다. 사진을 누르면 크게 볼 수 있습니다.</p>
          <div className="masonry g-grid">
            {images.map((img, i) => (
              <a key={img.src} href={img.src} onClick={(e) => { e.preventDefault(); setOpen(i); }}>
                <img src={img.src} alt={img.alt} loading="lazy" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {open >= 0 && (
        <div className="g-lightbox" role="dialog" aria-modal="true" aria-label="사진 크게 보기" onClick={() => setOpen(-1)}>
          <button type="button" className="g-x" aria-label="닫기" onClick={() => setOpen(-1)}>✕</button>
          <button type="button" className="g-nav prev" aria-label="이전 사진" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + images.length) % images.length); }}>‹</button>
          <img src={images[open].src} alt={images[open].alt} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="g-nav next" aria-label="다음 사진" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % images.length); }}>›</button>
          <p className="g-count">{open + 1} / {images.length}</p>
        </div>
      )}
    </>
  );
}
