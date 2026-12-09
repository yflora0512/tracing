import { useEffect, useRef, useState } from 'react';
import Flow from './Flow.jsx';
import Value from './Value.jsx';
import { PersonaExact } from './Persona.jsx';
import { Part, Text } from './Exact.jsx';
import { asset } from './parts.jsx';
import DATA, { TICKS, DIAL_DY, DOTS, PN } from './exactData.js';
import { CHG_COLS, CHG_GX, CHG_BX, CHG_PTS, CHG_TABS, CHG_NUM, CHG_CARD_X } from './changeData.js';

/* Figma 517:24570 좌표 그대로 둔 채 원래 모션을 다시 얹는다.
   - 페르소나: DAY 자리에서 화면에 고정되어 스크롤하면 NIGHT로 전환, 끝나면 NIGHT 자리에 놓인다.
   - Service Flow: 여섯 원이 겹쳐 있다가 펼쳐진다(Flow.jsx).
   - Design Core Value: 네 원이 겹쳐 있다가 펼쳐진다(Value.jsx).
   - 점심·저녁 다이얼: 화면에 들어오면 호가 돌아와 시각에 멈춘다.
   - 글자: 화면에 들어오면 살짝 떠오른다. */
const k = (v) => `calc(${v} * var(--k))`;

/** 같은 영역(data-g) 글자는 한꺼번에 떠오르고, 그 영역 이미지(.x-img)는 조금 뒤에 뜬다.
 *  묶음이 없는 글자는 하나씩. 화면 아래로 다시 내려가면 처음 상태로 돌아가 다시 뜬다. */
export function useRiseAll(root) {
  useEffect(() => {
    const el = root.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const els = [...el.querySelectorAll(".x-rise, .x-img")];
    const byG = new Map();
    els.forEach((n) => {
      const g = n.dataset.g;
      if (g) byG.set(g, [...(byG.get(g) || []), n]);
    });
    el.classList.add("has-rise");
    const members = (n) => (n.dataset.g ? byG.get(n.dataset.g) : [n]);
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const ms = members(e.target);
          if (e.isIntersecting) ms.forEach((n) => n.classList.add("is-in"));
          else if (e.boundingClientRect.top > window.innerHeight && ms.every((n) => n.getBoundingClientRect().top > window.innerHeight)) ms.forEach((n) => n.classList.remove("is-in"));
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root]);
}

/** 관심 지표 카드: 스크롤 위치에 따라 아래에서 떠오르며 생긴다(스크롤을 올리면 되돌아간다). */
export function useScrub(root) {
  useEffect(() => {
    const els = [...root.current.querySelectorAll(".x-scrub")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      els.forEach((n) => {
        const top = n.parentNode.getBoundingClientRect().top + n.offsetTop;
        const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.6)));
        n.style.setProperty("--p", p.toFixed(3));
      });
    };
    const on = () => raf || (raf = requestAnimationFrame(tick));
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [root]);
}

/* ── 페르소나: 기존 Persona.jsx 무대(고정 → 사진이 훑어지며 한지우 ↔ 윤서진, 시간 막대 08:10 → 21:40) ──
   글자만 Figma 517 글자. 무대 위치 = DAY 프레임(4128), 끝 위치 = NIGHT 프레임(5359). */
/* 새 시안(0:514): PERSONA 라벨 8115, 한지우 프레임 8198. 윤서진은 시안에 없어 이전 판 글자(PN, 블록 기준 y)를 쓴다.
   무대가 고정되어 있는 동안 스크롤할 거리(1231)만큼 섹션이 시안보다 길다. */
export const P_TOP = 8097;
export const P_H = 2490;
const S_TOP = 8198; // 무대(882) 시작
const group = (dy) => (dy < 300 ? 0 : dy < 620 ? 1 : dy < 720 ? 2 : dy < 820 ? 3 : 4);
/* 닫는 따옴표(”)는 Figma에서 고정 좌표라 실제 글자 끝과 떨어진다 → 인용문 마지막 글자 바로 뒤에 붙인다(여는 따옴표와 같은 간격) */
const CLOSE = (t) => t.segs[0].s === "\u201d";
const personaTexts = (y0, src = DATA.T) => {
  const ts = src.filter((t) => t.y >= y0 && t.y < y0 + 1111 && t.segs[0].f !== "Outfit");
  const close = ts.find(CLOSE);
  return ts.filter((t) => !CLOSE(t)).map((t) => (close && t.segs[0].z === 31 && t.y - y0 < 40 ? { ...t, segs: [...t.segs, { ...close.segs[0], s: "\u200a\u201d" }] } : t));
};

function Slot({ n }) {
  const day = personaTexts(S_TOP).filter((t) => group(t.y - S_TOP) === n);
  const night = personaTexts(0, PN).filter((t) => group(t.y) === n);
  const label = (t) => t.segs[0].f === "SUIT";
  return (
    <div className="d-ps__slot x-slot" style={{ "--n": n }}>
      {day.filter(label).map((t, i) => (
        <Text key={i} t={t} y0={S_TOP} cls="" />
      ))}
      {[[day, S_TOP, "is-day"], [night, 0, "is-night"]].map(([ts, y0, c]) => (
        <div key={c} className={`d-ps__v ${c}`}>
          {ts.filter((t) => !label(t)).map((t, i) => (
            <Text key={i} t={t} y0={y0} cls="" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function PersonaSwitch() {
  const head = DATA.T.filter((t) => t.y >= P_TOP && t.y < S_TOP);
  return (
    <div className="x-part x-psx" style={{ height: k(P_H) }}>
      <PersonaExact
        head={head.map((t, i) => (
          <Text key={i} t={t} y0={P_TOP + 18} />
        ))}
        slots={{ top: <Slot n={0} />, rest: [1, 2, 3, 4].map((n) => <Slot key={n} n={n} />) }}
      />
    </div>
  );
}

/* ── Service Flow ── */
const DISC = 6541; // 첫 원 위 끝 (새 시안)
const F_TOP = DISC - 757;
const FX = 534; // 원 왼쪽 끝
const A_TOP = 1080; // Flow가 들어 있는 Part 위 끝
const BASE = [[0, 0], [0.278, 0.02], [0.389, 0.16], [0.444, 0.31], [0.5, 0.5], [0.556, 0.69], [0.611, 0.84], [0.722, 0.98], [1, 1]];
const isFlowItem = (t) => t.y >= DISC - 1 && t.y < DISC + 1109;
const flowRole = (t) => {
  const s = t.segs[0].s;
  if (['/01', 'DAY'].includes(s)) return ['d-flow__end', 0];
  if (['/06', 'NIGHT'].includes(s)) return ['d-flow__end', 5];
  const i = Math.min(5, Math.max(0, Math.round((t.y - DISC - 37) / 188)));
  if (t.x >= 1400) return ['d-flow__s', i];
  return [t.segs[0].z >= 28 ? 'd-flow__ko' : 'd-flow__en', i];
};
/* 원 안 글자: 원(가로 534–1152) 정가운데로 */
const MID = { "d-flow__ko": DISC + 37, "d-flow__en": DISC + 78 };
const box = (x, y, w, h) => ({ left: k(x), top: k(y - F_TOP), width: k(w), height: k(h) });

export function FlowExact() {
  const items = DATA.T.filter(isFlowItem).map((t) => [t, ...flowRole(t)]);
  return (
    <Flow id="experience" aria-label="하루 흐름" style={{ top: k(F_TOP - A_TOP), height: k(1900) }}>
      <i className="d-flow__glow x-abs" style={box(FX, DISC + 72, 618, 940)} aria-hidden="true">
        <i />
      </i>
      <svg className="d-flow__line x-abs" style={box(224, DISC + 111, 8, 868)} viewBox="224 0 8 868" aria-hidden="true">
        <line x1="228" y1="0" x2="228" y2="865" stroke="#000" strokeWidth="0.6" strokeDasharray="1.2 1.2" strokeDashoffset="0.6" />
        <circle cx="228" cy="865" r="1.6" />
      </svg>
      <ol>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <li key={i} style={{ '--i': i }}>
            <i className="d-flow__e x-abs" style={{ ...box(FX, DISC + 188 * i, 618, 144), zIndex: 6 - i }} aria-hidden="true">
              <svg viewBox="0 0 618 144">
                {i === 5 && (
                  <linearGradient id="d-flow-base" x1="0" y1="0" x2="0" y2="1">
                    {BASE.map(([o, a]) => (
                      <stop key={o} offset={o} stopColor="#c6def7" stopOpacity={a} />
                    ))}
                  </linearGradient>
                )}
                <ellipse cx="309" cy="72" rx="308.5" ry="71.5" />
              </svg>
            </i>
            {items
              .filter(([, , n]) => n === i)
              .map(([t, role], j) => (
                <Text key={j} t={t} y0={F_TOP} cls={role} style={MID[role] && { left: k(FX), width: k(618), textAlign: "center", top: k(MID[role] + 188 * i - F_TOP) }} />
              ))}
          </li>
        ))}
      </ol>
    </Flow>
  );
}
export const skipFlow = isFlowItem;

/* ── Design Core Value: 네 원 위 끝 5244 (Value.jsx 안에서 원은 470) ── */
const V_RING = 5244;
export const skipValue = (t) => t.y >= V_RING && t.y < V_RING + 420;
export function ValueExact() {
  return (
    <div className="x-val" style={{ top: k(V_RING - 470 - A_TOP), height: k(1080) }}>
      <Value />
    </div>
  );
}

/* ── 최종 시안 Design Core Value (Group 232 + 점 Group 197·234·235·236) ──
   지름 422 점선 원 네 개(가운데 404 · 775 · 1146 · 1517, 5468). 선은 왼쪽 위 #3e8ede에서 오른쪽 아래 흰색으로 옅어지고, 원 맨 아래에 점이 있다.
   화면에 들어오면: 가운데 겹쳐 있던 원이 제자리로 펼쳐지고 → 점에서 출발해 원이 한 바퀴 그려지고 → 글자가 떠오른다. */
const RV_TOP = 5150;
const RV_H = 560;
const RV = [
  { m: [0.5, 0.86603, -0.86603, 0.5, 481.231, 5179.771], cx: 404, dot: 412, en: "Clear", ko: ["한눈에", "알기 쉽게"], ty: 5419, ky: 5466 },
  { m: [0.70711, 0.70711, -0.70711, 0.70711, 774.952, 5169.601], cx: 775, dot: 783, en: "Guided", ko: ["따라하기", "쉽게"], ty: 5426, ky: 5473 },
  { m: [0.70711, 0.70711, -0.70711, 0.70711, 1145.903, 5169.604], cx: 1146, dot: 1154, en: "Adaptive", ko: ["상황과", "피부에 맞게"], ty: 5420, ky: 5473 },
  { m: [0.25882, 0.96593, -0.96593, 0.25882, 1666.054, 5209.581], cx: 1517, dot: 1524, en: "Layered", ko: ["중첩되는", "정보"], ty: 5415, ky: 5473 },
];
const RV_MID = (404 + 1517) / 2;
export function ValueRings({ y0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.classList.add("is-in");
      else if (e.boundingClientRect.top > window.innerHeight) el.classList.remove("is-in");
    }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="x-rings" ref={ref} style={{ top: k(RV_TOP - y0), height: k(RV_H) }}>
      {RV.map((r, i) => (
        <div key={r.en} className="x-rings__i" style={{ "--i": i, "--dx": k(RV_MID - r.cx) }}>
          <svg viewBox={`0 ${RV_TOP} 1920 ${RV_H}`} aria-hidden="true">
            <defs>
              <linearGradient id={`x-rg-${i}`} x1="0.345" y1="0.956" x2="1.02" y2="0.786">
                <stop offset="0" stopColor="#3e8ede" />
                <stop offset="1" stopColor="#fff" />
              </linearGradient>
              <mask id={`x-rm-${i}`} maskUnits="userSpaceOnUse" x="0" y={RV_TOP} width="1920" height={RV_H}>
                <circle className="x-rings__draw" cx={r.cx} cy="5468" r="211" transform={`rotate(90 ${r.cx} 5468)`} pathLength="1" fill="none" stroke="#fff" strokeWidth="12" />
              </mask>
            </defs>
            <g mask={`url(#x-rm-${i})`}>
              <g transform={`matrix(${r.m.join(" ")})`}>
                <circle cx="211" cy="211" r="209.345" fill="none" stroke={`url(#x-rg-${i})`} strokeWidth="3.31" strokeDasharray="5.5 5.5" />
              </g>
            </g>
            <g className="x-rings__dot">
              <circle cx={r.dot} cy="5679" r="8" fill="#3e8ede" fillOpacity="0.3" />
              <circle cx={r.dot} cy="5679" r="5" fill="#3e8ede" />
            </g>
          </svg>
          <b style={{ left: k(r.cx - 150), top: k(r.ty - RV_TOP - 22.4) }}>{r.en}</b>
          <span style={{ left: k(r.cx - 150), top: k(r.ky - RV_TOP - 17.6) }}>
            {r.ko[0]}
            <br />
            {r.ko[1]}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── 점심·저녁 다이얼 ── */
const R = 1436.8;
const C0 = 15327; // 아침 다이얼 가운데 눈금 위 끝
const DIALS = DIAL_DY.map((dy, i) => ({ y: C0 + dy - 134.5, cy: C0 + dy + R, dy, dot: DOTS[i] }));
const BAND = 540;
const inBand = (t, d) => t.y >= d.y && t.y < d.y + BAND;
export const skipDial = (t) => DIALS.some((d) => inBand(t, d));

/* 시각·제목을 점(960)과 같은 세로축에 맞춘다 */
const CENTER = { left: 0, width: "100%", textAlign: "center" };

function Dial({ d, y0 }) {
  const ref = useRef(null);
  /* 스크롤 위치(목표)를 관성 있게 따라가며 호가 돌아 시각에 멈춘다. 스크롤을 올리면 거꾸로 돈다. */
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let cur = 0;
    let raf = 0;
    const target = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.6)));
    };
    const tick = () => {
      const t = target();
      cur += (t - cur) * 0.08;
      if (Math.abs(t - cur) < 0.0005) cur = t;
      el.style.setProperty("--p", cur.toFixed(4));
      raf = cur === t ? 0 : requestAnimationFrame(tick);
    };
    const on = () => raf || (raf = requestAnimationFrame(tick));
    cur = target();
    el.style.setProperty("--p", cur.toFixed(4));
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  const texts = DATA.T.filter((t) => inBand(t, d));
  const arc = texts.filter((t) => t.segs[0].f === 'Outfit');
  const head = texts.filter((t) => t.segs[0].f !== 'Outfit');
  return (
    <div className="x-dial2" ref={ref} style={{ top: k(d.y - y0), height: k(BAND) }}>
      <div className="x-dial2__arc" style={{ transformOrigin: `${k(960)} ${k(d.cy - d.y)}` }}>
        {TICKS.map(([x, y, h, r]) => (
          <i key={x} className="x-tick" style={{ left: k(x), top: k(y + d.dy - d.y), height: k(h), background: h > 10 ? '#9ea8b5' : '#ccd4db', transform: `rotate(${-r}deg)` }} />
        ))}
        {arc.map((t, i) => (
          <Text key={i} t={t} y0={d.y} cls={t.segs[0].z > 40 ? 'x-key' : ''} style={t.segs[0].z > 40 ? CENTER : undefined} />
        ))}
      </div>
      <i className="x-dot" style={{ left: k(952), top: k(d.dot - d.y) }} />
      {head.map((t, i) => (
        <Text key={i} t={t} y0={d.y} cls="x-dhead" style={{ ...CENTER, '--n': i }} />
      ))}
    </div>
  );
}

export function Dials({ y0, from = 0 }) {
  return DIALS.slice(from).map((d) => <Dial key={d.y} d={d} y0={y0} />);
}

/* ── 피부 변화(Skin Tracking): Figma 927:9045 941:358 (800, 28194, 1030×505 = 1158×568의 0.8895배) ──
   볼 사진 DAY 1 → 3 → 7 세 칸 위에 수분 그래프(42 → 48 → 60).
   스크롤을 관성 있게 따라가며 선이 그려지고, 선이 닿는 날의 사진·점·값이 차례로 선명해진다. */
const SG_W = 1158;
const SG_H = 568;
const SG_GAP = 4;
const SG_COL = (SG_W - SG_GAP * 2) / 3;
const sgY = (v) => 520 - (v - 30) * 10; // 수분 30 → 520, 70 → 120
const SG_DAYS = [
  { day: "DAY 1", v: 42, note: "건조 · 각질", src: "skin1.jpg", alt: "DAY 1 — 각질이 일어난 건조한 볼" },
  { day: "DAY 3", v: 48, note: "+6 회복", src: "skin2.jpg", alt: "DAY 3 — 각질이 줄어든 볼" },
  { day: "DAY 7", v: 60, note: "목표 도달", src: "skin3.jpg", alt: "DAY 7 — 촉촉하고 윤이 나는 볼" },
];
const SG_PTS = [[0, sgY(39)], ...SG_DAYS.map((d, i) => [SG_COL * i + SG_GAP * i + SG_COL / 2, sgY(d.v)]), [SG_W, sgY(61.5)]];
/* 점들을 지나는 부드러운 곡선(Catmull-Rom → 베지어) */
const SG_PATH = SG_PTS.map((p, i) => {
  if (i === 0) return `M${p[0]} ${p[1]}`;
  const p0 = SG_PTS[i - 2] || SG_PTS[i - 1];
  const p1 = SG_PTS[i - 1];
  const p3 = SG_PTS[i + 1] || p;
  const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6];
  const c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6];
  return `C${c1.map((n) => n.toFixed(1)).join(" ")} ${c2.map((n) => n.toFixed(1)).join(" ")} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
}).join(" ");

export function SkinGraph({ x, y, s = 1 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let cur = 0;
    let raf = 0;
    const target = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
    };
    const tick = () => {
      const t = target();
      cur += (t - cur) * 0.08;
      if (Math.abs(t - cur) < 0.0005) cur = t;
      el.style.setProperty("--p", cur.toFixed(4));
      raf = cur === t ? 0 : requestAnimationFrame(tick);
    };
    const on = () => raf || (raf = requestAnimationFrame(tick));
    cur = target();
    el.style.setProperty("--p", cur.toFixed(4));
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <figure className="x-sg" ref={ref} style={{ left: k(x), top: k(y), width: k(SG_W), height: k(SG_H), scale: s === 1 ? undefined : String(s), transformOrigin: "0 0" }} aria-label="볼 수분 변화 — DAY 1 42, DAY 3 48, DAY 7 60">
      {SG_DAYS.map((d, i) => (
        <div key={d.day} className="x-sg__col" style={{ "--i": i, left: k((SG_COL + SG_GAP) * i), width: k(SG_COL) }}>
          <img src={asset(`exact/img/${d.src}`)} alt={d.alt} loading="lazy" decoding="async" />
          <span className="x-sg__day">{d.day}</span>
        </div>
      ))}
      <svg className="x-sg__graph" viewBox={`0 0 ${SG_W} ${SG_H}`} aria-hidden="true">
        {[40, 50, 60].map((v) => (
          <g key={v} className="x-sg__grid">
            <line x1="0" x2={SG_W} y1={sgY(v)} y2={sgY(v)} />
            <text x={SG_W - 18} y={sgY(v) - 8}>{v}</text>
          </g>
        ))}
        <path className="x-sg__line" d={SG_PATH} pathLength="1" />
      </svg>
      {SG_DAYS.map((d, i) => {
        const [px, py] = SG_PTS[i + 1];
        return (
          <div key={d.day} className="x-sg__pt" style={{ "--i": i, left: k(px), top: k(py) }}>
            <i />
            <span>
              <b>{d.v}</b>
              {d.note}
            </span>
          </div>
        );
      })}
    </figure>
  );
}

/* ── 로고타입(새 시안 1:496, 9356–10436): 스크롤을 관성 있게 따라가며
   가이드 선이 그어지고 → 모서리 네모가 생기고 → Trac:ing 외곽선이 그려진 뒤 안이 채워진다. 스크롤을 올리면 거꾸로. */
const LOGO_PATHS = [
  "M2.10815 70.9825V56.3494H71.0572V70.9825H44.5192V147H28.6461V70.9825H2.10815ZM110.774 85.4915V99.5045H105.194C94.2808 99.5045 87.4603 105.333 87.4603 117.238V147H72.3312V85.8635H86.5922L87.4603 94.7922C90.0645 88.7158 95.8929 84.6235 104.077 84.6235C106.186 84.6235 108.294 84.8715 110.774 85.4915ZM138.062 148.612C125.041 148.612 117.104 141.048 117.104 129.515C117.104 118.23 125.289 111.161 139.798 110.045L158.151 108.681V107.317C158.151 99.0085 153.191 95.6603 145.502 95.6603C136.574 95.6603 131.613 99.3805 131.613 105.829H118.716C118.716 92.56 129.629 83.8794 146.246 83.8794C162.74 83.8794 172.908 92.8081 172.908 109.797V147H159.639L158.523 137.947C155.919 144.272 147.61 148.612 138.062 148.612ZM143.022 137.203C152.323 137.203 158.275 131.623 158.275 122.198V118.974L145.502 119.966C136.078 120.834 132.481 123.934 132.481 128.895C132.481 134.475 136.202 137.203 143.022 137.203ZM184.175 116.246C184.175 97.2724 196.7 83.8794 214.805 83.8794C231.546 83.8794 242.955 93.1801 244.567 107.937H229.438C227.702 100.993 222.618 97.3964 215.425 97.3964C205.752 97.3964 199.304 104.713 199.304 116.246C199.304 127.779 205.256 134.971 214.929 134.971C222.493 134.971 227.826 131.251 229.438 124.554H244.691C242.831 138.815 230.926 148.612 214.929 148.612C196.328 148.612 184.175 135.715 184.175 116.246ZM334.209 147H319.08V85.7395H333.093L334.333 93.6761C338.177 87.4757 345.618 83.8794 353.927 83.8794C369.304 83.8794 377.24 93.4281 377.24 109.301V147H362.111V112.898C362.111 102.605 357.027 97.6444 349.214 97.6444C339.914 97.6444 334.209 104.093 334.209 114.014V147ZM387.393 115.006C387.393 97.1484 399.049 83.7554 416.535 83.7554C425.711 83.7554 432.904 87.5997 436.5 94.1721L437.368 85.7395H451.381V143.9C451.381 164.361 439.104 177.134 419.263 177.134C401.654 177.134 389.625 167.089 387.765 150.72H402.894C403.886 158.657 409.962 163.369 419.263 163.369C429.68 163.369 436.376 156.797 436.376 146.628V136.459C432.532 142.164 424.967 145.76 416.163 145.76C398.801 145.76 387.393 132.739 387.393 115.006ZM402.646 114.634C402.646 124.926 409.218 132.615 419.139 132.615C429.556 132.615 436.004 125.298 436.004 114.634C436.004 104.217 429.68 97.0244 419.139 97.0244C409.094 97.0244 402.646 104.589 402.646 114.634Z",
  "M285.224 148.809V87.5488H299.734V148.809H285.224ZM285.224 79.9842V65.1025H299.734V79.9842H285.224Z",
  "M270.84 108.612H255.587V93.2969H270.84V108.612ZM270.778 144.141H255.463V128.825H270.778V144.141Z",
];
const LG_H = [457, 480, 600, 623]; // 가로 가이드 선 y
const LG_V = [712, 735, 1185, 1208]; // 세로 가이드 선 x
const LG_SQ = [[712, 457], [1185, 457], [712, 600], [1185, 600]];

export function LogoDraw({ y }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let cur = 0;
    let raf = 0;
    const target = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.95)));
    };
    const tick = () => {
      const t = target();
      cur += (t - cur) * 0.07;
      if (Math.abs(t - cur) < 0.0005) cur = t;
      el.style.setProperty("--p", cur.toFixed(4));
      raf = cur === t ? 0 : requestAnimationFrame(tick);
    };
    const on = () => raf || (raf = requestAnimationFrame(tick));
    cur = target();
    el.style.setProperty("--p", cur.toFixed(4));
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="x-logo" ref={ref} style={{ top: k(y), height: k(1080) }}>
      <img className="x-logo__bg" src={asset("x2/logo-bg.jpg")} alt="" />
      <svg className="x-logo__svg" viewBox="0 0 1920 1080" role="img" aria-label="Trac:ing 로고타입">
        {LG_H.map((v, i) => (
          <line key={`h${v}`} className="x-logo__h" x1="0" y1={v} x2="1920" y2={v} style={{ "--n": i }} />
        ))}
        {LG_V.map((v, i) => (
          <line key={`v${v}`} className="x-logo__v" x1={v} y1="0" x2={v} y2="1080" style={{ "--n": i }} />
        ))}
        {LG_SQ.map(([x, yy], i) => (
          <rect key={i} className="x-logo__sq" x={x} y={yy} width="23" height="23" style={{ "--n": i }} />
        ))}
        <g transform="translate(733 423)">
          {LOGO_PATHS.map((d, i) => (
            <path key={i} className="x-logo__p" d={d} pathLength="1" style={{ "--n": i }} />
          ))}
        </g>
      </svg>
    </div>
  );
}

/* ── 디자인 모티프 카드 Scale · Overlap · Intensity (새 시안 1:524 / 1:529 / 1:535, 위 끝 11933) ──
   시안 모양 그대로 두고, 화면에 보이는 동안 뜻대로 은은하게 계속 움직인다.
   Scale(피부 고민의 범위): 큰 원이 작은 원 쪽에서 오른쪽으로 숨 쉬듯 넓어졌다 줄어든다.
   Overlap(피부 기록의 축적): 세 원이 천천히 벌어졌다 다시 모여 겹친다.
   Intensity(피부 고민의 정도): 진하기가 왼쪽에서 오른쪽으로 물결처럼 오르내린다(끝 값 20 · 45 · 75%).
   화면 밖에서는 멈춘다. */
const MOTIF = [
  { key: "scale", x: 90, w: 563, h: 547, c: [[175.9, 278.6, 39.1, 0.3], [337.25, 278.55, 97.75, 0.3]] },
  { key: "overlap", x: 678, w: 563, h: 547, c: [[227.75, 249.25, 102.65, 0.3], [335.35, 249.25, 102.65, 0.3], [281.55, 322.65, 102.65, 0.3]] },
  { key: "intensity", x: 1267, w: 564, h: 548, c: [[154.6, 273.9, 48.9, 0.2], [281.8, 273.9, 48.9, 0.45], [409, 273.9, 48.9, 0.75]] },
];
export function Motif({ y }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-on", e.isIntersecting)));
    [...el.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  return (
    <div className="x-motif" ref={ref} aria-hidden="true">
      {MOTIF.map((m) => (
        <div key={m.key} className={`x-motif__card is-${m.key}`} style={{ left: k(m.x), top: k(y), width: k(m.w), height: k(m.h) }}>
          <svg viewBox={`0 0 ${m.w} ${m.h}`}>
            {m.c.map(([cx, cy, r, a], i) => (
              <circle key={i} className="x-mc" style={{ "--i": i, "--a": a }} cx={cx} cy={cy} r={r - 0.5} fill="#3988d5" fillOpacity={a} stroke="#3e8ede" strokeWidth="0.98" strokeDasharray="1.955 1.955" />
            ))}
          </svg>
        </div>
      ))}
    </div>
  );
}

/* ── Personalized Care 겹친 원 (시안 22:3827 카드 + 22:3829 Group 186, 카드 90,24407 500×500) ──
   LOW → HIGH: 옅은 층(위)부터 한 장씩 내려와 겹쳐 쌓이고, 아래로 갈수록 진해진다. 왼쪽 점선 눈금이 함께 그어진다.
   화면에 들어오면 재생, 화면 아래로 다시 내려가면 처음 상태로. */
const LAYERS = [
  [24503, 0.1],
  [24563, 0.15],
  [24607, 0.2],
  [24661, 0.3],
  [24699, 0.5],
];
const LY = 24407;
export function LayerStack({ y0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.classList.add("is-in");
      else if (e.boundingClientRect.top > window.innerHeight) el.classList.remove("is-in");
    }, { rootMargin: "0px 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="x-layer" ref={ref} role="img" aria-label="겹친 원 — 아래로 갈수록 진하고 많이 겹친 상태(LOW에서 HIGH)" style={{ left: k(90), top: k(LY - y0), width: k(500), height: k(500) }}>
      <svg viewBox={`90 ${LY} 500 500`} aria-hidden="true">
        <rect x="90" y={LY} width="500" height="500" rx="20" fill="#fff" fillOpacity="0.3" />
        <line className="x-layer__axis" x1="187" y1="24557" x2="187" y2="24779" stroke="#8b8b8b" strokeWidth="0.6" strokeDasharray="1.2 1.2" pathLength="222" />
        <circle className="x-layer__end" cx="187" cy="24779" r="1.8" fill="#8b8b8b" />
        {LAYERS.map(([y, a], i) => (
          <ellipse key={y} className="x-layer__e" style={{ "--i": i, "--dy": k(LAYERS[0][0] - y) }} cx="375" cy={y + 54} rx="135" ry="54" fill="#3e8ede" fillOpacity={a} />
        ))}
      </svg>
      <b style={{ left: k(80), top: k(24525 - LY) }}>LOW</b>
      <b style={{ left: k(80), top: k(24790 - LY) }}>HIGH</b>
    </div>
  );
}

/* ── 마지막 구간 관심 지표 카드 (시안 m2 = 22:4395 → 누르면 22:1249 → 22:1181) ──
   카드 배경(탭·제목·말풍선)은 막대를 뺀 시안 이미지, 막대 7개는 직접 그려 높이가 움직인다.
   카드가 화면에 들어오면 막대가 차오르고, 보이는 동안 0.9초마다 수분 ↔ 유분이 저절로 바뀐다(막대가 왼쪽부터 차르르).
   막대 [x, 높이] (카드 기준, 아래 끝 350.2, 너비 45.1), 마지막 막대(오늘)는 파란 그라데이션 + 점 */
const CARD_BG = ["m2-b1.jpg", "m2-b2.jpg", "m2-b3.jpg"];
const BAR_X = [25.4, 79.4, 133.3, 187.3, 241.3, 295.2, 349.2];
const BAR_H = {
  water: [157.9, 148.9, 162.4, 135.3, 117.3, 99.2, 72.2],
  oil: [107.5, 148.9, 133.4, 146.8, 103.4, 129.2, 146.8],
};
export function CardSwitch({ style, cls, g }) {
  /* 화면에 보이는 동안 스크롤하지 않아도 수분 ↔ 유분이 저절로 번갈아 바뀌고, 막대가 차르르 이어서 움직인다. 누르면 바로 다음으로. */
  const [s, setS] = useState(0);
  const [grow, setGrow] = useState(0);
  const ref = useRef(null);
  const tick = useRef(0);
  const next = () => setS((v) => (v === 2 ? 1 : 2));
  const start = () => {
    clearInterval(tick.current);
    tick.current = setInterval(next, 900);
  };
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setGrow(1);
        if (!reduce) start();
      } else {
        clearInterval(tick.current);
        if (e.boundingClientRect.top > window.innerHeight) {
          setGrow(0);
          setS(0);
        }
      }
    }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      clearInterval(tick.current);
    };
  }, []);
  const press = () => {
    next();
    start();
  };
  const h = (s === 2 ? BAR_H.oil : BAR_H.water).map((v) => v * grow);
  return (
    /* 바깥 div는 떠오름(rise)이 붙이는 is-in을 지키도록 className을 바꾸지 않는다 */
    <div className={cls} style={style} data-g={g} ref={ref}>
      <button type="button" className={`x-card is-s${s}`} onClick={press} aria-label={s === 2 ? "관심 지표 유분 보통 40" : "관심 지표 수분 낮음 32"}>
        {CARD_BG.map((src, i) => (
          <img key={src} src={asset(`x2/ov/${src}`)} alt="" className={i === s ? "is-on" : ""} loading="lazy" decoding="async" />
        ))}
        {BAR_X.map((x, i) => (
          <i key={x} className={`x-card__bar${i === 6 ? " is-today" : ""}`} style={{ "--i": i, left: k(x), height: k(h[i]), transitionDuration: grow ? undefined : "0s" }}>
            {i === 6 && <b />}
          </i>
        ))}
        <i className="x-card__tap" aria-hidden="true" />
      </button>
    </div>
  );
}

/* ── Scan Ready → 피부 스캔 (시안 22:2967 → Section 43:397) ──
   버튼을 누르지 않아도, 화면에 보이는 동안 '스캔 시작'이 눌린 듯 반짝인 뒤 볼 → T존 → 턱 → 얼굴 전체 → 측정 완료로 넘어가고 다시 처음으로.
   배경은 스캔 바·진행 바를 뺀 시안 이미지. 스캔 바(얼굴 위 가로선)와 위쪽 진행 바 4칸은 직접 그려
   한 구간 동안 스캔 바가 다음 위치로 미끄러지고 그 칸이 함께 차오른다(구간이 바뀌어도 끊기지 않게 이어짐).
   [이미지, 머무는 시간(ms), 측정 구간 0~3 | -1] — 화면을 누르면 바로 다음 장면으로. */
const SCAN_SEQ = [
  ["scan-ready.jpg", 1600, -1],
  ["sd2.jpg", 850, 0],
  ["sd4.jpg", 850, 1],
  ["sd6.jpg", 850, 2],
  ["sd7.jpg", 850, 3],
  ["sd8.jpg", 300, -1],
  ["sd9.jpg", 1600, -1],
];
const SCAN_Y = [233, 288, 343, 398, 468]; // 구간별 스캔 바 위치(카드 기준)
const SEG_X = [249.2, 308.3, 367.5, 426.6];
export function ScanSeq({ style, cls, g }) {
  const [i, setI] = useState(0);
  const prev = useRef(0);
  const [p, setP] = useState(0); // 바로 전 장면: 새 장면이 다 나타날 때까지 아래에 그대로 둬서 겹쳐 비치지 않게
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  const step = () => setI((v) => (v + 1) % SCAN_SEQ.length);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setTimeout(step, SCAN_SEQ[i][1]);
    return () => clearTimeout(t);
  }, [i, on]);
  useEffect(() => {
    setP(prev.current);
    prev.current = i;
  }, [i]);
  const [, dur, seg] = SCAN_SEQ[i];
  const run = i > 0; // 스캔 중·완료 화면
  const done = i >= SCAN_SEQ.length - 2; // 네 칸 다 찬 뒤
  const lineFrom = seg >= 0 ? SCAN_Y[seg] : SCAN_Y[4];
  const lineTo = seg >= 0 ? SCAN_Y[seg + 1] : SCAN_Y[4];
  return (
    /* 바깥 div는 떠오름(rise)이 붙이는 is-in을 지키도록 className을 바꾸지 않는다 */
    <div className={cls} style={style} data-g={g} ref={ref}>
      <button type="button" className={`x-scan is-${run ? "run" : "ready"}${on ? "" : " is-off"}`} onClick={step} aria-label={run ? "피부 스캔 진행 화면" : "피부 스캔 준비 화면, 잠시 뒤 스캔이 시작됩니다"}>
        {SCAN_SEQ.map(([src], n) => (
          <img key={src} src={asset(`x2/ov/${src}`)} alt="" className={n === i ? "is-on" : n === p ? "is-prev" : ""} loading="lazy" decoding="async" />
        ))}
        {/* 진행 바: 지금 구간 칸은 파란색으로 차오르고, 다음 구간이 시작되면 끝난 칸은 검정(#222)으로 바뀜. 측정 완료 화면은 네 칸 모두 검정 */}
        {SEG_X.map((x, n) => {
          const end = i === SCAN_SEQ.length - 1;
          const full = run && (done || n <= seg);
          const black = end || (seg >= 0 ? n < seg : run && n < 3);
          return (
            <i key={x} className={`x-scan__seg${black ? " is-done" : ""}${end ? " is-end" : ""}`} style={{ left: k(x), opacity: run ? 1 : 0 }}>
              <b style={{ transform: `scaleX(${full ? 1 : 0})`, transitionDuration: run && n === seg ? `${dur}ms, 0.35s` : run ? "0s, 0.35s" : "0s, 0s" }} />
            </i>
          );
        })}
        {run && (
          <>
            <i key={`l${i}`} className={`x-scan__line${i === SCAN_SEQ.length - 1 ? " is-out" : ""}`} style={{ "--from": k(lineFrom), "--to": k(lineTo), animationDuration: seg >= 0 ? `${dur}ms` : undefined }} />
          </>
        )}
        <i className="x-scan__tap" aria-hidden="true" key={run ? "n" : "t"} />
      </button>
    </div>
  );
}

/* ── 화장 안내 패널 (시안 22:1387, 1122,30620 637×130) ──
   스크롤하지 않아도 보이는 동안 계속 반복:
   블러셔 3/4 '광대 위쪽에 가볍게 두드려요' — 세 번째 칸이 파랗게 차오름
   → 블러셔 4/4 '남은 색을 가볍게 블렌딩해요' — 세 번째 칸은 검정, 네 번째 칸이 차오름 → 처음으로.
   배경은 글자·진행 바를 뺀 시안 이미지(m4-bg), 글자와 진행 바는 직접 그린다. 좌표는 패널 기준. */
const GUIDE = [
  { a: "광대 위쪽에 ", b: "두드려요", step: "블러셔 3/4", left: "4분" },
  { a: "남은 색을 ", b: "블렌딩해요", step: "블러셔 4/4", left: "2분" },
];
const GSEG = [[128, 114.3], [246.4, 76.2], [326.7, 114.3], [445, 76.2]];
const G_FILL = 1300; // 한 칸이 차오르는 시간
const G_HOLD = [150, 450]; // 다 찬 뒤 머무는 시간
export function GuidePanel({ style, cls, g }) {
  const [s, setS] = useState(0); // 0: 3/4, 1: 4/4
  const [run, setRun] = useState(false); // false: 지금 칸 비움(바로), true: 차오름
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!run) {
      const t = setTimeout(() => setRun(true), 80);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setRun(false);
      setS((v) => 1 - v);
    }, G_FILL + G_HOLD[s]);
    return () => clearTimeout(t);
  }, [on, run, s]);
  const cur = 2 + s; // 지금 차오르는 칸
  return (
    /* 바깥 div는 떠오름(rise)이 붙이는 is-in을 지키도록 className을 바꾸지 않는다 */
    <div className={cls} style={style} data-g={g} ref={ref}>
      <div className="x-guide" role="img" aria-label={`${GUIDE[s].step}: ${GUIDE[s].a}가볍게 ${GUIDE[s].b}, ${GUIDE[s].left} 남음`}>
        <img src={asset("x2/ov/m4-bg.jpg")} alt="" loading="lazy" decoding="async" />
        {GUIDE.map((m, i) => (
          <div key={i} className={`x-guide__set${i === s ? " is-on" : ""}`} aria-hidden="true">
            <p className="x-guide__msg">
              {m.a}
              <em>가볍게</em> {m.b}
            </p>
            <p className="x-guide__step">{m.step}</p>
            <p className="x-guide__left">
              <b>{m.left}</b> 남음
            </p>
          </div>
        ))}
        {GSEG.map(([x, w], n) => {
          const done = n < cur;
          const fill = n === cur && run ? 1 : done ? 1 : 0;
          return (
            <i key={x} className={`x-guide__seg${done ? " is-done" : ""}`} style={{ left: k(x), width: k(w) }} aria-hidden="true">
              <b style={{ transform: `scaleX(${fill})`, transitionDuration: n === cur && run ? `${G_FILL}ms, 0.4s` : "0s, 0.4s" }} />
            </i>
          );
        })}
      </div>
    </div>
  );
}

/* ── 히어로 로고 (시안 cover 1:2354, 667,368 610×273) ──
   배경은 로고만 뺀 시안(hero-bg). 화면에 들어오면(처음 열 때 포함):
   Trac:ing 전체(':'와 'i'까지)의 외곽선이 흰 선으로 한꺼번에 그려지고 → 다 함께 안이 채워진다.
   그 뒤로는 가만히 있다. 화면 밖으로 나갔다 오면 다시 재생. */
const HERO_WORD = "M2.80022 94.0271V74.5902H94.384V94.0271H59.1341V195H38.0501V94.0271H2.80022ZM147.139 113.299V131.912H139.727C125.231 131.912 116.172 139.654 116.172 155.467V195H96.0762V113.793H115.019L116.172 125.653C119.631 117.582 127.373 112.146 138.244 112.146C141.045 112.146 143.845 112.476 147.139 113.299ZM183.385 197.141C166.09 197.141 155.548 187.093 155.548 171.774C155.548 156.785 166.419 147.396 185.691 145.914L210.069 144.102V142.29C210.069 131.254 203.481 126.806 193.268 126.806C181.408 126.806 174.82 131.748 174.82 140.313H157.689C157.689 122.688 172.184 111.158 194.256 111.158C216.164 111.158 229.671 123.018 229.671 145.584V195H212.046L210.564 182.975C207.105 191.376 196.068 197.141 183.385 197.141ZM189.974 181.987C202.328 181.987 210.234 174.575 210.234 162.056V157.773L193.268 159.091C180.75 160.244 175.973 164.362 175.973 170.951C175.973 178.363 180.914 181.987 189.974 181.987ZM244.636 154.15C244.636 128.948 261.273 111.158 285.322 111.158C307.559 111.158 322.713 123.512 324.854 143.113H304.758C302.452 133.889 295.699 129.112 286.145 129.112C273.297 129.112 264.732 138.831 264.732 154.15C264.732 169.468 272.638 179.022 285.486 179.022C295.534 179.022 302.617 174.081 304.758 165.186H325.019C322.548 184.128 306.735 197.141 285.486 197.141C260.779 197.141 244.636 180.01 244.636 154.15ZM443.924 195H423.828V113.629H442.442L444.089 124.171C449.195 115.935 459.078 111.158 470.114 111.158C490.54 111.158 501.082 123.841 501.082 144.925V195H480.986V149.702C480.986 136.03 474.232 129.442 463.855 129.442C451.501 129.442 443.924 138.007 443.924 151.185V195ZM514.567 152.502C514.567 128.783 530.05 110.993 553.276 110.993C565.465 110.993 575.019 116.099 579.795 124.83L580.948 113.629H599.562V190.882C599.562 218.061 583.255 235.027 556.9 235.027C533.509 235.027 517.532 221.684 515.061 199.941H535.157C536.474 210.483 544.546 216.743 556.9 216.743C570.736 216.743 579.631 208.013 579.631 194.506V180.999C574.524 188.576 564.477 193.353 552.782 193.353C529.721 193.353 514.567 176.057 514.567 152.502ZM534.827 152.008C534.827 165.68 543.557 175.892 556.735 175.892C570.571 175.892 579.137 166.174 579.137 152.008C579.137 138.172 570.736 128.618 556.735 128.618C543.393 128.618 534.827 138.666 534.827 152.008Z";
export function HeroLogo() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-on", e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} className="x-hlogo" viewBox="0 0 610 273" style={{ left: k(667), top: k(368), width: k(610), height: k(273) }} role="img" aria-label="Trac:ing">
      <path className="x-hlogo__word" d={HERO_WORD} pathLength="1" />
      <g className="x-hlogo__colon">
        <path className="x-hlogo__dot is-1" pathLength="1" d="M359.757 145.339H339.496V124.996H359.757V145.339Z" />
        <path className="x-hlogo__dot is-2" pathLength="1" d="M359.674 192.531H339.332V172.188H359.674V192.531Z" />
      </g>
      <path className="x-hlogo__stem" pathLength="1" d="M378.855 197.663V116.293H398.129V197.663H378.855Z" />
      <path className="x-hlogo__idot" pathLength="1" d="M378.855 106.245V86.478H398.129V106.245H378.855Z" />
    </svg>
  );
}

/* ── 피부 변화 화면 (시안 22:3192 → 63:5435 → 72:965 → 68:6062: 전체 → 이마 → 볼 → 턱) ──
   스크롤하지 않아도 보이는 동안 계속 그 자리에서 바뀐다.
   배경은 그래프 칸·선·점, 탭, 숫자, 아래 카드 선택 표시를 뺀 시안(change-bg). 그 위에 직접 그려서
   칸 묶음은 왼쪽부터 차르르 위아래로 미끄러지고, 선과 점은 같은 물결로 따라 움직이며,
   탭의 흰 바탕과 아래 카드 선택 표시가 옆으로 미끄러지고, 숫자는 살짝 올라오며 바뀐다. */
const CHG_HOLD = 1500; // 한 장면이 머무는 시간
const CHG_DUR = 650; // 한 점이 움직이는 시간
const CHG_LAG = 14; // 왼쪽 → 오른쪽으로 번지는 간격(점 하나당 ms)
const chgEase = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export function ChangeShow({ style, cls, g }) {
  const [s, setS] = useState(0);
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  const gLine = useRef(null);
  const bLine = useRef(null);
  const gDots = useRef([]);
  const bDots = useRef([]);
  const cur = useRef({ g: [...CHG_PTS[0].g], b: [...CHG_PTS[0].b] });
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setTimeout(() => setS((v) => (v + 1) % 4), CHG_HOLD);
    return () => clearTimeout(t);
  }, [s, on]);
  /* 선·점: 시작 값에서 목표 값으로, 왼쪽 점부터 조금씩 늦게 출발 */
  useEffect(() => {
    const from = { g: [...cur.current.g], b: [...cur.current.b] };
    const to = CHG_PTS[s];
    const paint = () => {
      const G = cur.current.g;
      const B = cur.current.b;
      gLine.current?.setAttribute("points", CHG_GX.map((x, i) => `${x},${G[i]}`).join(" "));
      bLine.current?.setAttribute("points", [`${CHG_GX[18]},${G[18]}`, ...CHG_BX.map((x, i) => `${x},${B[i]}`)].join(" "));
      G.forEach((y, i) => gDots.current[i]?.setAttribute("cy", y));
      B.forEach((y, i) => bDots.current[i]?.setAttribute("cy", y));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cur.current = { g: [...to.g], b: [...to.b] };
      paint();
      return undefined;
    }
    let raf = 0;
    let t0;
    const step = (ms) => {
      t0 ??= ms;
      const el = ms - t0;
      let done = true;
      const mix = (a, b, i) => {
        const k = Math.min(1, Math.max(0, (el - i * CHG_LAG) / CHG_DUR));
        if (k < 1) done = false;
        return a + (b - a) * chgEase(k);
      };
      cur.current.g = from.g.map((a, i) => mix(a, to.g[i], i));
      cur.current.b = from.b.map((a, i) => mix(a, to.b[i], i + 19));
      paint();
      if (!done) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [s]);
  const num = CHG_NUM[s];
  return (
    /* 바깥 div는 떠오름(rise)이 붙이는 is-in을 지키도록 className을 바꾸지 않는다 */
    <div className={cls} style={style} data-g={g} ref={ref}>
      <div className="x-chg" role="img" aria-label={`피부 변화 화면 · ${CHG_TABS[s][0]}: 최고 ${num.hi}, 최저 ${num.lo}, 최근 4주 변화 ${num.ch}`}>
        <img className="x-chg__bg" src={asset("x2/ov/change-bg.jpg")} alt="" loading="lazy" decoding="async" />
        {/* 탭 */}
        <i className="x-chg__pill" style={{ left: k(CHG_TABS[s][1]), width: k(CHG_TABS[s][2]) }} aria-hidden="true" />
        {CHG_TABS.map(([t, x, w], i) => (
          <span key={t} className={`x-chg__tab${i === s ? " is-on" : ""}`} style={{ left: k(x), width: k(w) }} aria-hidden="true">
            {t}
          </span>
        ))}
        {/* 숫자 줄 */}
        <span className="x-chg__lab" style={{ left: k(57.5) }} aria-hidden="true">최고</span>
        <span className="x-chg__lab" style={{ left: k(num.x2) }} aria-hidden="true">최저</span>
        <span className="x-chg__lab" style={{ left: k(num.x3) }} aria-hidden="true">최근 4주 변화</span>
        {[["hi", 57.5], ["lo", num.x2], ["ch", num.x3]].map(([key, x]) => (
          <span key={key} className={`x-chg__val${key === "ch" ? " is-blue" : ""}`} style={{ left: k(x) }} aria-hidden="true">
            <b key={s}>{num[key]}</b>
          </span>
        ))}
        {/* 그래프 */}
        <svg className="x-chg__svg" viewBox="0 0 1151 653" aria-hidden="true">
          <defs>
            <clipPath id="x-chg-clip">
              <rect x="84" y="269.1" width="597" height="164" />
            </clipPath>
          </defs>
          <g clipPath="url(#x-chg-clip)">
            {CHG_COLS.map(([x, blue, ops, tops], c) => (
              <g key={x} className="x-chg__col" style={{ transform: `translateY(${tops[s] - tops[0]}px)`, transitionDelay: `${c * 18}ms` }}>
                {ops.map((o, j) => (
                  <rect key={j} x={x} y={tops[0] + 20.5 * j} width="21.48" height="19.02" rx="2.24" fill={blue ? "#3e8ede" : "#9e9e9e"} fillOpacity={o} />
                ))}
              </g>
            ))}
          </g>
          <polyline ref={gLine} className="x-chg__gline" points={CHG_GX.map((x, i) => `${x},${CHG_PTS[0].g[i]}`).join(" ")} />
          <polyline ref={bLine} className="x-chg__bline" points={[`${CHG_GX[18]},${CHG_PTS[0].g[18]}`, ...CHG_BX.map((x, i) => `${x},${CHG_PTS[0].b[i]}`)].join(" ")} />
          {CHG_GX.map((x, i) => (
            <circle key={`g${x}`} ref={(el) => (gDots.current[i] = el)} cx={x} cy={CHG_PTS[0].g[i]} r="2.24" fill="#9e9e9e" />
          ))}
          {CHG_BX.map((x, i) => (
            <circle key={`b${x}`} ref={(el) => (bDots.current[i] = el)} cx={x} cy={CHG_PTS[0].b[i]} r="2.98" fill="#222" />
          ))}
        </svg>
        {/* 아래 지표 카드 선택 표시 */}
        <i className="x-chg__card" style={{ left: k(CHG_CARD_X[s]) }} aria-hidden="true" />
        {/* 카드 안 원·글자는 선택 표시 위에 */}
        <img className="x-chg__cards" src={asset("x2/ov/change-cards.png")} alt="" loading="lazy" decoding="async" />
      </div>
    </div>
  );
}

/* 피부 스캔 결과 화면(Figma 22:3054): '스캔 완료' 알림이 먼저 뜨고, 이어서 얼굴 위 원들이 퍼지며
   그와 동시에 오른쪽 '오늘 목표' 그래프가 왼쪽부터 그려진다. 스크롤 없이 그 자리에서 반복. */
const SR = {
  pill: [307.6, 107.1, 97.8, 33.6],
  a1: [262.8, 300.1, 130.2, 140.7], a2: [406.5, 332.9, 61.7, 61.7], a3: [348.7, 251.9, 25.3, 25.3],
  a4: [302.5, 203.8, 25.3, 25.3], a5: [364.2, 225, 40.7, 40.7],
  l1: [111.6, 352.1, 81.2, 33], l2: [526.6, 226.9, 66.2, 33],
  area: [753.1, 179, 248.9, 50.5], line: [752.3, 178.1, 250.7, 38.7],
  halo: [993.4, 170.7, 14.5, 17.3], goal: [997.2, 174.5, 9.6, 9.6], glab: [974.9, 145.8, 32.9, 27],
};
const SR_AREAS = ["a1", "a2", "a5", "a3", "a4"]; // 볼 → 반대쪽 볼 → T존 순서로 퍼진다
const SR_SHOW = 4800; // 다 뜬 채 머무는 시간까지(관리 코스가 두 번째 제품으로 넘어간 뒤 잠시 머문다)
const SR_GAP = 700; // 사라진 뒤 다시 시작하기까지

export function ScanDone({ style, cls, g }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!vis) return setOn(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setOn(true);
    let t = setTimeout(function step() {
      setOn((v) => {
        t = setTimeout(step, v ? SR_GAP : SR_SHOW);
        return !v;
      });
    }, 1000); // 화면이 떠오른 뒤 시작
    return () => clearTimeout(t);
  }, [vis]);
  /* '오늘 목표' 숫자: 그래프가 그려지는 동안 42 → 60으로 올라가 목표 점과 함께 멈춘다 */
  const num = useRef(null);
  useEffect(() => {
    const el = num.current;
    if (!on) return undefined;
    const t0 = performance.now() + 550;
    let raf = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, Math.max(0, (now - t0) / 900));
      const e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      el.textContent = String(Math.round(42 + 18 * e));
      if (p < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [on]);
  const at = (key, d, extra) => {
    const [x, y, w, h] = SR[key];
    return { left: k(x), top: k(y), width: k(w), height: k(h), "--d": `${d}s`, ...extra };
  };
  const img = (key, c, d, extra) => (
    <img key={key} className={`x-sr__l ${c}`} src={asset(`x2/ov/sr/${key}.png`)} alt="" style={at(key, d, extra)} loading="lazy" decoding="async" />
  );
  return (
    /* 바깥 div는 떠오름(rise)이 붙이는 is-in을 지키도록 className을 바꾸지 않는다 */
    <div className={cls} style={style} data-g={g} ref={ref}>
      <div className={`x-sr${on ? " is-on" : ""}`} role="img" aria-label="피부 스캔 완료 — 볼 홍조·건조 3단계, T존 트러블 2단계, 오늘 수분 목표 42에서 60">
        <img className="x-sr__bg" src={asset("x2/ov/sr/bg.jpg")} alt="" loading="lazy" decoding="async" />
        {img("pill", "x-sr__pill", 0)}
        {SR_AREAS.map((a, i) => img(a, "x-sr__area", 0.55 + i * 0.09))}
        {img("l1", "x-sr__lab", 0.95)}
        {img("l2", "x-sr__lab", 1.05)}
        {img("area", "x-sr__fill", 0.7)}
        {img("line", "x-sr__wipe", 0.55)}
        {img("halo", "x-sr__pop", 1.45)}
        {img("goal", "x-sr__pop", 1.4)}
        {img("glab", "x-sr__lab", 1.55)}
        <b className="x-sr__num" ref={num} aria-hidden="true">60</b>
        {/* 관리 코스: 그래프가 다 그려진 뒤 두 번째 제품(갈바닉 디바이스)으로 넘어간다 */}
        <div className="x-sr__car" aria-hidden="true">
          <div className="x-sr__track">
            {["c1", "c2", "c3"].map((c, i) => (
              <img key={c} src={asset(`x2/ov/sr/${c}.png`)} alt="" style={{ left: k(246.2 * i) }} loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
        <i className="x-sr__dot is-a" aria-hidden="true" />
        <i className="x-sr__dot is-b" aria-hidden="true" />
        <i className="x-sr__dot is-c" aria-hidden="true" />
        <span className="x-sr__btn">피부 기록 저장</span>
      </div>
    </div>
  );
}

/* 거울 홈 화면(Figma 22:2072): 홈 버튼이 눌리면 알림 문구, 오늘의 포커스(문구·그래프), 관심 지표 막대가 한 번에 뜬다.
   스크롤 없이 그 자리에서 반복. */
const HM = {
  home: [1063, 100.9, 41.6, 41.6],
  alert: [740.1, 101.7, 176.6, 17.6], arr: [1010.1, 102.5, 5, 16],
  ftitle: [746.5, 186.5, 262.2, 32], farea: [755.3, 255.4, 244.7, 43], fline: [755.2, 254.6, 244.8, 26.3],
  ftoday: [999.5, 280, 0.8, 18.4], fdot: [995.2, 275.2, 9.6, 9.6], ftip: [943.3, 228.1, 77.4, 58.4],
  b1: [744.1, 478.9, 32.6, 113.8], b2: [783.2, 485.4, 32.7, 107.3], b3: [822.2, 475.6, 32.7, 117], b4: [861.3, 495.1, 32.7, 97.5],
  b5: [900.3, 508.1, 32.7, 84.5], b6: [939.4, 521.1, 32.7, 71.5], b7: [978.4, 540.6, 32.7, 52],
  bdot: [990.7, 536.7, 8, 7.9], btip: [933, 425.3, 89.2, 69.2],
};
const HM_SHOW = 4200; // 눌린 뒤 다 뜬 채 머무는 시간까지
const HM_GAP = 1000; // 비워진 화면으로 있다가 다시 누르기까지

export function HomeShow({ style, cls, g }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!vis) return setOn(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setOn(true);
    let t = setTimeout(function step() {
      setOn((v) => {
        t = setTimeout(step, v ? HM_GAP : HM_SHOW);
        return !v;
      });
    }, 1100); // 화면이 떠오른 뒤 첫 누름
    return () => clearTimeout(t);
  }, [vis]);
  const img = (key, c, d) => {
    const [x, y, w, h] = HM[key];
    return <img key={key} className={`x-hm__l ${c}`} src={asset(`x2/ov/home/${key}.png`)} alt="" style={{ left: k(x), top: k(y), width: k(w), height: k(h), "--d": `${d}s` }} loading="lazy" decoding="async" />;
  };
  const [hx, hy, hw] = HM.home;
  return (
    /* 바깥 div는 떠오름(rise)이 붙이는 is-in을 지키도록 className을 바꾸지 않는다 */
    <div className={cls} style={style} data-g={g} ref={ref}>
      <div className={`x-hm${on ? " is-on" : ""}`} role="img" aria-label="거울 홈 화면 — 홈을 누르면 '3일째 볼 수분이 줄고 있어요' 알림, 오늘의 포커스 '볼이 계속 건조해요'와 수분 그래프, 관심 지표 막대가 함께 뜬다">
        <img className="x-hm__bg" src={asset("x2/ov/home/bg.jpg")} alt="" loading="lazy" decoding="async" />
        <i className="x-hm__ring" style={{ left: k(hx), top: k(hy), width: k(hw), height: k(hw) }} aria-hidden="true" />
        <img className="x-hm__home" src={asset("x2/ov/home/home.png")} alt="" style={{ left: k(hx), top: k(hy), width: k(hw), height: k(hw) }} loading="lazy" decoding="async" />
        {/* 알림: 바 자체가 제자리에서 톡 떨어지듯 도착하고(살짝 튕김 + 빛 번짐), 글자가 뒤따른다 */}
        <div className="x-hm__alert" style={{ left: k(725.7), top: k(89), width: k(303.7), height: k(43.2) }}>
          <img src={asset("x2/ov/home/bar.png")} alt="" loading="lazy" decoding="async" />
          <img className="x-hm__atxt" src={asset("x2/ov/home/alert.png")} alt="" style={{ left: k(740.1 - 725.7), top: k(101.7 - 89), width: k(176.6), height: k(17.6) }} loading="lazy" decoding="async" />
          <img className="x-hm__atxt" src={asset("x2/ov/home/arr.png")} alt="" style={{ left: k(1010.1 - 725.7), top: k(102.5 - 89), width: k(5), height: k(16) }} loading="lazy" decoding="async" />
        </div>
        {img("ftitle", "x-hm__up", 0.4)}
        {img("farea", "x-hm__wipe", 0.5)}
        {img("fline", "x-hm__wipe", 0.4)}
        {img("ftoday", "x-hm__up", 1.2)}
        {img("fdot", "x-hm__pop", 1.2)}
        {img("ftip", "x-hm__up", 1.3)}
        {["b1", "b2", "b3", "b4", "b5", "b6", "b7"].map((b, i) => img(b, "x-hm__bar", 0.4 + i * 0.06))}
        {img("bdot", "x-hm__pop", 1.15)}
        {img("btip", "x-hm__up", 1.25)}
      </div>
    </div>
  );
}
