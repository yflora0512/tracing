import { asset } from './parts.jsx';
import TEXT from './designText.js';
import DATA from './exactData.js';

/* 새 시안(Figma CpOLmCH54jW4JyKFpdLxxm 0:514)을 좌표 그대로 옮긴 판.
   - 글자: Figma 글자 노드 값(폰트·굵기·크기·자간·행간·색·위치) 그대로 HTML로.
   - 그 외(사진·도형·화면): 글자를 뺀 대지를 2000px씩 잘라 낸 이미지(public/show/exact) 그대로.
   - 다이얼 눈금: 또렷하게 HTML로.
   1px = 화면 너비/1920. */

const FAM = { Pretendard: "'Pretendard Variable', Pretendard, sans-serif", Outfit: 'Outfit, sans-serif', SUIT: "'SUIT Variable', SUIT, 'Pretendard Variable', sans-serif" };
const WGT = { Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
const k = (v) => `calc(${v} * var(--k))`;

export function Text({ t, y0, cls = "x-rise", style: extra, g }) {
  const lines = t.segs.map((s) => s.s).join('').split('\n').length;
  const lh = (s) => (s.lh === 'auto' ? t.h / lines : s.lh);
  const first = t.segs[0];
  const auto = t.ar === 'WIDTH_AND_HEIGHT';
  const style = {
    left: k(t.x),
    top: k(t.y - y0),
    width: auto && t.al === 'LEFT' ? undefined : k(t.w),
    textAlign: t.al.toLowerCase(),
    whiteSpace: auto ? 'pre' : 'pre-wrap',
    wordBreak: t.wb, // wb: 시안처럼 글자 단위로 줄바꿈할 문단만 'normal'
    fontFamily: FAM[first.f],
    fontWeight: WGT[first.w],
    fontSize: k(first.z),
    letterSpacing: k(first.ls),
    lineHeight: k(lh(first)),
    color: first.c,
    opacity: t.o < 1 ? t.o : undefined,
    transform: t.r ? `rotate(${-t.r}deg)` : undefined,
    ...extra,
  };
  return (
    <p className={`x-t ${cls}`} style={style} data-g={g}>
      {t.segs.length === 1
        ? first.s
        : t.segs.map((s, i) => (
            <span key={i} style={{ fontFamily: FAM[s.f], fontWeight: WGT[s.w], fontSize: k(s.z), letterSpacing: k(s.ls), color: s.c }}>
              {s.s}
            </span>
          ))}
    </p>
  );
}

/* 같은 영역 묶기: 세로로 GAP 안에 이어지는 글자끼리 한 묶음. 이미지는 세로로 가장 많이 겹치는(없으면 가장 가까운) 묶음에 붙어, 그 글자가 뜬 뒤에 뜬다. */
const GAP = 110;
function groupTexts(texts) {
  const order = [...texts].sort((a, b) => a.y - b.y);
  const groups = [];
  for (const t of order) {
    const last = groups[groups.length - 1];
    if (last && t.y <= last.y1 + GAP) {
      last.items.push(t);
      last.y1 = Math.max(last.y1, t.y + t.h);
    } else groups.push({ y0: t.y, y1: t.y + t.h, items: [t] });
  }
  return groups;
}
const overlap = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0);
function pickGroup(groups, y, h) {
  let best = -1;
  let score = -Infinity;
  groups.forEach((g, i) => {
    const o = overlap(g.y0, g.y1, y, y + h);
    const sc = o > 0 ? o : -Math.min(Math.abs(g.y0 - (y + h)), Math.abs(y - g.y1));
    if (sc > score) {
      score = sc;
      best = i;
    }
  });
  return best;
}

/** 대지의 [y0, y1) 구간: 타일 이미지 + 그 구간 글자 + 따로 뜨는 이미지(imgs)
 *  imgs: { src, x, y, w, h, text?: 글자처럼 함께 뜸, render?: (style, className, g) => 요소 } */
export function Part({ y0, y1, tiles, skip, still, imgs = [], children, className = "" }) {
  const texts = DATA.T.filter((t) => t.y >= y0 && t.y < y1 && !(skip && skip(t)));
  const groups = groupTexts(texts);
  const gid = new Map();
  groups.forEach((g, i) => g.items.forEach((t) => !(still && still(t)) && gid.set(t, `${y0}-${i}`)));
  return (
    <div className={`x-part ${className}`} style={{ height: k(y1 - y0) }}>
      {tiles.filter(([, y, h]) => y < y1 && y + h > y0).map(([src, y, h], i) => (
        <img key={src} className="x-tile" src={asset(`x2/${src}`)} alt="" style={{ top: k(y - y0), height: k(h) }} loading={i < 1 ? "eager" : "lazy"} decoding="async" />
      ))}
      {imgs.map((m) => {
        const gi = pickGroup(groups, m.y, m.h);
        const g = m.g || (gi < 0 ? undefined : `${y0}-${gi}`); // m.g: 여러 이미지를 한 묶음으로 같이 띄울 때
        const style = { left: k(m.x), top: k(m.y - y0), width: k(m.w), height: k(m.h), borderRadius: m.r ? k(m.r) : undefined };
        const cls = m.scrub ? "x-abs x-scrub" : m.text ? "x-abs x-rise" : m.still ? "x-abs" : "x-abs x-img"; // m.still: 처음부터 떠 있음(흰 바탕 위에서 떠오르면 깜박여 보이는 사진)
        if (m.render) return <span key={m.key || m.src} style={{ display: "contents" }}>{m.render(style, cls, g)}</span>;
        return <img key={m.src} className={cls} src={asset(`x2/ov/${m.src}`)} alt={m.alt || ""} style={style} data-g={m.scrub ? undefined : g} loading="lazy" decoding="async" />;
      })}
      {texts.map((t, i) => (
        <Text key={i} t={t} y0={y0} g={gid.get(t)} cls={still && still(t) ? "x-still" : undefined} />
      ))}
      {children}
    </div>
  );
}

const place = (x, y, w, h) => ({ left: k(x), top: k(y), width: k(w), height: k(h) });
function Outline({ id, label, as: Tag = 'span' }) {
  const t = TEXT[id];
  return (
    <Tag className="x-o">
      <span className="x-live">{label}</span>
      <svg style={place(t.x, t.y, t.w, t.h)} viewBox={t.vb} aria-hidden="true">
        <path d={t.d} fill={t.fill === 'black' ? '#000' : t.fill} />
      </svg>
    </Tag>
  );
}

/** 히어로(0–1080): 사진 + 로고·메뉴·제목(Figma 외곽선 글자) */
export function Hero({ nav, go }) {
  return (
    <header className="x-part x-hero" style={{ height: k(1080) }}>
      <img className="x-abs" style={place(0, -1, 1929, 1081)} src={asset('design/hero.jpg')} alt="밝은 방 책상에서 거울을 보며 볼을 만지는 여성" fetchpriority="high" />
      <a className="x-abs" href="#d-top" onClick={go(0)} aria-label="Trac:ing" style={place(103, 65, 92, 41.24)}>
        <svg viewBox="103 65 92 41.24" width="100%" height="100%" aria-hidden="true">
          <path d={TEXT.logoT.d} />
          <path d={TEXT.logoI.d} />
          <path d={TEXT.logoC.d} />
        </svg>
      </a>
      <Outline id="desc" label="From day to night / Smart beauty mirror" as="p" />
      <nav aria-label="바로가기">
        {nav.map(([label, target], i) => (
          <a key={i} href={`#${label}`} onClick={go(target)} className="x-nav">
            <Outline id={`nav${i}`} label={label} />
          </a>
        ))}
      </nav>
      <h1>
        <Outline id="title" label="Beauty in your rhythm" />
        <Outline id="titleKo" label="매일을 쉽고 나답게" />
      </h1>
    </header>
  );
}
