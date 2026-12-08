import { useEffect, useRef } from 'react';
import { asset } from './parts.jsx';

/* 화면 설명. 장면·단계·글·버튼 위치는 첫 페이지(Core.jsx)의 Scenes와 같다. 화면 이미지는 Figma '미러 화면' 섹션(387:7344) 완성본 여섯 장. 아침 결과는 메이크업 화면 위에 기록 카드를 얹어 보여 준다.
   1025px 이상: 한 화면에 멈춰 있는 동안 하루를 두른 시간 다이얼이 가운데 있다가, 장면 시각을 누르거나 스크롤하면 왼쪽으로 들어가 함께 돈다(끌어서 돌릴 수도 있다).
   장면마다 사용 전 → 조작 → 결과 세 화면이 스크롤에 따라 넘어가고, 누를 버튼에는 TAP 표시가 뜬다(누르면 다음 단계로).
   화면 안 부분에 마우스를 올리면 디자인 시스템 이름(Figma 화면 규칙 13:1794)이 뜬다.
   hotspot / parts: [왼쪽, 위, 너비, 높이] (화면 대비 %) */
const PARTS = {
  makeup: [['Head Bold 27', 15, 17, 32.6, 12], ['Tracing Guide', 20, 42, 20, 18]],
  'scan-ready': [['Card Head Bold 25', 64.4, 31, 18.8, 7], ['Tracing Guide', 18.4, 28, 26.8, 47]],
  'scan-result': [['Layered Circle', 22, 48, 20, 15], ['Card Head Bold 25', 64.5, 19.5, 8, 6], ['Action #3E8EDE', 73.6, 89.2, 15.7, 6.2]],
  routine: [['Glass Morphism', 2.9, 13.7, 58.4, 81.7], ['Card Head Bold 25', 64.9, 41, 19.6, 4]],
};
export const SCENES = [
  {
    time: 490,
    en: 'Morning',
    head: ["Morning Check", ["나에게 맞춰가는","바쁜 하루의 시작과 끝"], ["현재 피부 상태와 최근의 변화를 한눈에 살펴보며,","오늘의 피부에 맞는 메이크업을 준비합니다."]],
    title: ['매일을', '쉽고 나답게'],
    tags: ['출근 시각', '행동 한 줄', '보정 기록'],
    steps: [
      { phase: '사용 전', title: '거울이 먼저 알려 준다', img: 'design/mirror/home.jpg', desc: '어제 저녁 기록으로 “볼이 계속 건조해요”를 먼저 보여 줍니다.', tap: [91.6, 24.2, 5.8, 7.6, '메이크업', 'left'] },
      { phase: '조작 → 화면 변화', title: '지금 할 행동 한 줄', img: 'design/mirror/makeup.jpg', parts: 'makeup', desc: '얼굴 위에는 한 줄만. 제품과 영상은 얼굴 밖으로 옮겼습니다.', tap: [72.3, 89.2, 17.1, 6.4, '다음 단계'] },
      { phase: '결과', title: '보정 부위까지 기록', img: 'design/mirror/makeup.jpg', parts: 'makeup', note: ['✓ 기록됨', '보정 부위 볼 → 저녁으로'], desc: '고친 부위와 걸린 시간이 저녁으로 넘어갑니다.' },
    ],
  },
  {
    time: 1300,
    en: 'Night',
    head: ["Night Check", ["하루를 마친 피부를","부위별로 재고 겹쳐 읽는다"], ["아침의 기록을 이어 받아, 볼 · T존 · 턱을 차례로 재고","겹친 원으로 변화의 범위와 기간을 보여 줍니다."]],
    title: ['재고,', '겹쳐 읽는다.'],
    tags: ['볼 · T존 · 턱', '크기 = 범위', '겹침 = 기간'],
    steps: [
      { phase: '사용 전', title: '오늘 볼 것부터', img: 'design/mirror/scan-ready.jpg', parts: 'scan-ready', desc: '아침 기록을 이어 받아 “볼이 3일째 건조해요”로 시작합니다.', tap: [63.1, 88.2, 26.3, 7.4, '스캔 시작'] },
      { phase: '조작 → 화면 변화', title: '부위별로 측정', img: 'design/mirror/scan.jpg', auto: true, desc: '볼 → T존 → 턱 순서로 자동 측정합니다.' },
      { phase: '결과', title: '겹친 원으로 읽기', img: 'design/mirror/scan-result.jpg', parts: 'scan-result', desc: '클수록 넓고, 겹칠수록 오래된 고민입니다.' },
    ],
  },
  {
    time: 1909,
    en: 'Tomorrow',
    head: ["Tomorrow Routine", ["오늘의 기록이","내일 아침을 바꾼다"], ["쌓인 변화를 읽어 루틴에 1분을 더하고,","다음 날 07:49, 달라진 아침으로 이어 갑니다."]],
    title: ['더하고,', '이어 간다.'],
    tags: ['AI 제안', '수분 앰플 +1분', '루틴 반영'],
    steps: [
      { phase: '사용 전', title: 'AI가 1분을 제안한다', img: 'design/mirror/routine.jpg', parts: 'routine', desc: '“기초에 수분 앰플 1분을 더할까요?”', tap: [65, 65.3, 10.8, 4.7, '추가'] },
      { phase: '조작 → 화면 변화', title: '내일 루틴에 반영', img: 'design/mirror/routine.jpg', parts: 'routine', note: ['✓ 추가됨', '기초 3분 → 4분'], desc: '기초 단계가 1분 늘어납니다.', tap: [63, 89.3, 26.4, 6.2, '저장'] },
      { phase: '결과', title: '07:49, 달라진 아침', img: 'design/mirror/routine.jpg', parts: 'routine', note: ['✓ 저장됨', '내일 아침 07:49 시작'], desc: '07:50이 07:49로. 하루가 다시 아침으로 이어집니다.' },
    ],
  },
];
const PER = 3; // 장면마다 단계 수
const K = SCENES.length * PER;
/* 시간 다이얼: 06시부터 다음 날 10시까지 30분 간격 56칸이 한 바퀴. 장면 시각은 가장 가까운 칸에 넣는다 */
const T0 = 360;
const NOTCH = 30;
const RING = 56;
const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const LABELS = Array.from({ length: RING }, (_, i) => clock(T0 + i * NOTCH));
const SPOT = SCENES.map((s) => {
  const i = Math.round((s.time - T0) / NOTCH);
  LABELS[i] = clock(s.time);
  return i;
});
/* Figma 517:24942: 21:52(스캔 결과 시각)도 강조해 둔다 */
const MARK = Math.round((1312 - T0) / NOTCH);
LABELS[MARK] = clock(1312);
/* 점심 12:30(Lunch Check)도 다이얼에 강조해 둔다 */
const LUNCH = Math.round((750 - T0) / NOTCH);
LABELS[LUNCH] = clock(750);
const DEG = 360 / RING;
/* 거울을 쓰는 리듬: 장면 시각 가까이일수록 안쪽 막대가 길다(0.06 ~ 1) */
const BAR = LABELS.map((_, i) => {
  const h = (T0 + i * NOTCH) / 60;
  const g = (c, w) => Math.exp(-(((h - c) / w) ** 2));
  return Math.max(0.06, g(8.17, 0.75), g(21.67, 0.85), g(31.82, 0.6)).toFixed(3);
});
const ARC = 4 / DEG; // 위쪽 호에서는 30분 = 4°로 좁힌다
/* 열린 호의 눈금: 이미지(그라데이션) 대신 선으로. 반지름 1500, 1° = 7.5분, 4°(30분)마다 굵게 */
const TICKS = Array.from({ length: 53 }, (_, n) => {
  const k = n - 26;
  const big = k % 4 === 0;
  const a = (k * Math.PI) / 180;
  const r1 = 1500 - 14;
  const r2 = 1500 - (big ? 30 : 22);
  return [960 + r1 * Math.sin(a), 40 + 1500 - r1 * Math.cos(a), 960 + r2 * Math.sin(a), 40 + 1500 - r2 * Math.cos(a), big, 1 - (Math.abs(k) / 27) ** 2].map((v) => (typeof v === 'number' ? +v.toFixed(2) : v));
});
const STORY = true; // 다이얼 구간은 아침 첫 화면(가운데 원 → 위쪽 호 + 제목)까지만. 이후 시각은 아래 장면마다 새 다이얼 화면(Story.jsx)이 뜬다
const SPREAD = 7.5; // 화면이 열린 뒤 위쪽 호에 남는 칸 수(양쪽)
const INTRO = 0.9; // 다이얼이 가운데 있는 구간(화면 높이 대비)
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (k) => k * k * (3 - 2 * k);
const MOVE = 0.45; // 장면의 마지막 단계 끝에서 다음 시각으로 흘러가는 구간
const box = ([l, t, w, h]) => ({ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` });

// 다이얼에서는 흐름만, 자세한 설명은 아래 기능 섹션(How.jsx)의 같은 시각으로 이어 간다
const MORE = [
  ['morning', '01–03'],
  ['night', '04–05'],
  ['tomorrow', '06'],
];
const down = (id) => (e) => {
  e.preventDefault(); // HashRouter라 해시 이동 대신 스크롤
  document.getElementById(`how-${id}`)?.scrollIntoView({ behavior: 'smooth' });
};

function View({ st, on, next }) {
  return (
    <div className={`d-scr__view ${on ? 'is-on' : ''}`} aria-hidden={!on}>
      <img src={asset(st.img)} alt="" loading="lazy" decoding="async" />
      {st.note && (
        <div className="d-scr__note">
          <b>{st.note[0]}</b>
          <span>{st.note[1]}</span>
        </div>
      )}
      {st.tap && (
        <button type="button" className="d-scr__tap" style={box(st.tap)} data-to={next} tabIndex={on ? 0 : -1} aria-label={`${st.tap[4]} — 다음 단계로`}>
          <span className={`d-scr__tip ${st.tap[5] === 'left' ? 'is-left' : ''}`}>
            <b>TAP</b> {st.tap[4]}
          </span>
        </button>
      )}
      {st.auto && <span className="d-scr__timer" aria-hidden="true" />}
    </div>
  );
}

export default function Screens() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const stage = el.querySelector('.d-scr__stage');
    const dial = el.querySelector('.d-scr__dial');
    const slots = [...dial.querySelectorAll('span')];
    const texts = [...el.querySelectorAll('.d-scr__txt')];
    const cards = [...el.querySelectorAll('.d-scr__card')];
    const heads = [...el.querySelectorAll('.d-scr__head')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const travel = () => el.offsetHeight - stage.offsetHeight;
    let scene = -1;
    let phase = -1;
    let m = SPOT[0];
    let open = null;
    let o = 0; // 0 가운데 ~ 1 왼쪽
    let fly = null; // 눌러서 옮길 때
    let slide = null;
    let goal = m;
    let raf = 0;
    let last = 0;
    const paint = () => {
      const e = smooth(o);
      stage.style.setProperty('--o', e.toFixed(4));
      stage.style.setProperty('--ph', `${((((-m % 1) + 1) % 1) * DEG * ARC).toFixed(3)}deg`); // 위쪽 호 눈금이 시각과 함께 돈다
      slots.forEach((n, i) => {
        let d = (((i - m) % RING) + RING) % RING;
        if (d > RING / 2) d -= RING;
        const a = Math.abs(d);
        n.style.setProperty('--near', smooth(Math.max(0, 1 - a)).toFixed(3)); // 점 앞에 온 정도
        // 가운데에서는 한 바퀴가 다 보이고, 왼쪽에서는 가까운 것만 남는다
        const wrap = Math.abs(d - (i - m)) > 1 ? 1 - e : 1; // 위쪽 호에서는 한 바퀴 넘어간 칸(06:00 왼쪽의 다음날 시각)을 숨긴다
        n.style.opacity = (wrap * (1 - e * Math.min(1, a / SPREAD)) * Math.min(1, Math.abs(a * DEG - 93.2) / 2.6)).toFixed(3);
        // 왼쪽 절반에서는 글자를 바로 세운다(칸과 칸 사이에서 옅어지며 뒤집는다)
        n.style.setProperty('--flip', a * DEG - 93.2 > 0 ? '180deg' : '0deg');
        // 튀어나온 글자만큼 이웃을 벌린다
        n.style.setProperty('--a', `${(d * DEG + Math.sign(d) * Math.min(1, a) * 3.2 * (1 - (2 * a) / RING)).toFixed(3)}deg`);
      });
      const h = ((T0 + m * NOTCH) / 60) % 24;
      const night = Math.max(0, Math.min(1, h > 12 ? (h - 17) / 4 : (7 - h) / 2)) * e;
      stage.style.setProperty('--night', night.toFixed(3));
    };
    const name = (i) => [...el.querySelectorAll('.d-scr__mid')].forEach((n, k) => n.classList.toggle('is-at', k === i));
    const setOpen = (next, hard) => {
      if (next === open) return;
      open = next;
      stage.classList.toggle('is-open', next);
      if (!next) name(0);
      if (hard || reduced) {
        o = next ? 1 : 0;
        slide = null;
      } else slide = { from: o, to: next ? 1 : 0, t: 0, dur: 1.5 };
    };
    const show = (i, j) => {
      if (i !== scene) {
        scene = i;
        stage.dataset.at = i;
        [texts, cards, heads].forEach((set) => set.forEach((n, k) => n.classList.toggle('is-at', k === i)));
      }
      if (j === phase && i === scene && texts[i].dataset.on === String(j)) return;
      phase = j;
      texts[i].dataset.on = j;
      [...texts[i].querySelectorAll('li')].forEach((li, k) => {
        li.classList.toggle('is-on', k === j);
        li.classList.toggle('is-done', k < j);
      });
      [...cards[i].querySelectorAll('.d-scr__view')].forEach((v, k) => {
        v.classList.toggle('is-on', k === j);
        v.setAttribute('aria-hidden', k !== j);
        const tap = v.querySelector('.d-scr__tap');
        if (tap) tap.tabIndex = k === j ? 0 : -1;
      });
      cards[i].dataset.p = j;
    };
    const check = () => {
      const t = travel();
      if (t <= 0) return;
      const intro = INTRO * window.innerHeight;
      const top = el.getBoundingClientRect().top;
      const y = -top;
      setOpen(y > intro * 0.5, open === null || top > window.innerHeight);
      const q = Math.max(0, Math.min(0.9999, (y - intro) / (t - intro))) * K;
      const idx = Math.floor(q);
      const i = STORY ? 0 : Math.floor(idx / PER);
      const j = STORY ? 0 : idx % PER;
      const f = q - idx;
      const go = !STORY && i < SCENES.length - 1 && j === PER - 1 && f > 1 - MOVE ? smooth((f - 1 + MOVE) / MOVE) : 0;
      goal = SPOT[i] + (go ? (SPOT[i + 1] - SPOT[i]) * go : 0);
      // 들어올 때 살짝 돌면서 나타난다
      const come = Math.max(0, Math.min(1, 1 - top / window.innerHeight));
      stage.style.setProperty('--in', smooth(come).toFixed(3));
      if (top > 0) goal -= (1 - come) * 9;
      if (go > 0.5) show(i + 1, 0);
      else show(i, j);
      if (!raf) raf = requestAnimationFrame(run);
    };
    const run = (ms) => {
      const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0.016);
      last = ms;
      if (fly) {
        fly.t = Math.min(1, fly.t + dt / fly.dur);
        m = fly.from + (goal - fly.from) * ease(fly.t);
        if (fly.t === 1) fly = null;
      } else {
        m += (goal - m) * (reduced ? 1 : 1 - Math.exp(-dt * 9));
        if (Math.abs(goal - m) < 0.004) m = goal;
      }
      if (slide) {
        slide.t = Math.min(1, slide.t + dt / slide.dur);
        o = slide.from + (slide.to - slide.from) * ease(slide.t);
        if (slide.t === 1) slide = null;
      }
      paint();
      raf = m === goal && !fly && !slide ? 0 : requestAnimationFrame(run);
      if (!raf) last = 0;
    };
    paint();
    check();
    const base = () => el.getBoundingClientRect().top + window.scrollY;
    /** 단계 idx(0 ~ K-1)의 가운데쯤 */
    const place = (idx) => {
      const intro = INTRO * window.innerHeight;
      return base() + intro + ((idx + 0.3) / K) * (travel() - intro);
    };
    const to = (idx) => window.scrollTo({ top: place(Math.min(K - 1, idx)), behavior: reduced ? 'auto' : 'smooth' });
    // 다이얼에서 고르면 스크롤 자리는 바로 옮기고, 다이얼만 부드럽게 돌며 옮겨 간다
    const pick = (i) => {
      const there = i < 0 ? SPOT[0] : SPOT[i];
      if (!reduced) fly = { from: m, t: 0, dur: Math.min(1.9, 1.1 + Math.abs(there - m) * 0.02) };
      window.scrollTo({ top: i < 0 ? base() : place(i * PER), behavior: 'instant' });
      check();
    };
    const click = (e) => {
      const b = window.innerWidth > 1024 && e.target.closest('[data-to]');
      if (b) to(Number(b.dataset.to));
    };
    // 다이얼을 끌면 그만큼 스크롤되고, 짧게 누르면 고른다
    let grab = null;
    let moved = 0;
    let hit = null;
    const down = (e) => {
      if (e.button) return;
      grab = e.clientY;
      moved = 0;
      hit = e.target.closest('[data-pick]');
      dial.setPointerCapture(e.pointerId);
      dial.classList.add('is-grab');
      e.preventDefault();
    };
    const drag = (e) => {
      if (grab === null) {
        const b = e.target.closest?.('[data-pick]');
        if (!open) name(b && b.dataset.pick >= 0 ? Number(b.dataset.pick) : 0);
        return;
      }
      moved += Math.abs(grab - e.clientY);
      if (moved > 5) window.scrollBy(0, (grab - e.clientY) * 3);
      grab = e.clientY;
    };
    const drop = (e) => {
      if (grab !== null && moved <= 5 && hit && e.type === 'pointerup') pick(Number(hit.dataset.pick));
      grab = null;
      dial.classList.remove('is-grab');
    };
    dial.addEventListener('pointerdown', down);
    dial.addEventListener('pointermove', drag);
    dial.addEventListener('pointerup', drop);
    dial.addEventListener('pointercancel', drop);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    el.addEventListener('click', click);
    return () => {
      cancelAnimationFrame(raf);
      dial.removeEventListener('pointerdown', down);
      dial.removeEventListener('pointermove', drag);
      dial.removeEventListener('pointerup', drop);
      dial.removeEventListener('pointercancel', drop);
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      el.removeEventListener('click', click);
    };
  }, []);
  return (
    <section className="d-scr d-scr--top" id="screens" ref={ref} aria-label="화면 설명">
      <div className="d-scr__stage">
        <div className="d-scr__dial" aria-hidden="true">
          {LABELS.map((t, i) => {
            const k = SPOT.indexOf(i);
            return (
              <span key={i} className={k < 0 ? (i === MARK || i === LUNCH ? 'is-key is-mark' : '') : 'is-key'} style={{ '--bar': BAR[i] }}>
                <b data-pick={k < 0 ? undefined : k}>{t}</b>
              </span>
            );
          })}
          <em className="d-scr__ring" />
          <svg className="d-scr__ticks" viewBox="0 0 1920 400" aria-hidden="true">
            {TICKS.map(([x1, y1, x2, y2, big, op], k) => (
              <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className={big ? 'is-big' : undefined} style={{ opacity: op }} />
            ))}
          </svg>
          <em className="d-scr__needle" />
          <i data-pick="-1" />
        </div>
        <p className="d-scr__meta is-tl" aria-hidden="true">[ 24H MIRROR ROUTINE ]</p>
        <p className="d-scr__meta is-bl" aria-hidden="true">06:00 — 10:00 <span>+1</span></p>
        <p className="d-scr__meta is-br" aria-hidden="true">30 MIN / NOTCH · 56</p>
        {SCENES.map((s, i) => (
          <p className={`d-scr__mid ${i ? '' : 'is-at'}`} key={s.en} aria-hidden="true">
            {s.title[0]}
            <br />
            {s.title[1]}
          </p>
        ))}
        {SCENES.map((s, i) => (
          <div className={`d-scr__head ${i ? '' : 'is-at'}`} key={s.en} aria-hidden={i ? true : undefined}>
            <p className="d-scr__hl">{s.head[0]}</p>
            <h3>
              {s.head[1][0]}
              <br />
              {s.head[1][1]}
            </h3>
            <p className="d-scr__hd">
              {s.head[2][0]}
              <br />
              {s.head[2][1]}
            </p>
          </div>
        ))}
        <div className="d-scr__col">
          {SCENES.map((s, i) => (
            <div className={`d-scr__txt ${i ? '' : 'is-at'}`} key={s.en}>
              <p className="d-scr__t">
                <span>{String(i + 1).padStart(2, '0')}</span> {s.en}
                <em>{clock(s.time)}</em>
              </p>
              <h2>
                {s.title[0]}
                <br />
                {s.title[1]}
              </h2>
              <ol>
                {s.steps.map((st, j) => (
                  <li key={st.title} className={j ? '' : 'is-on'}>
                    <button type="button" data-to={i * PER + j}>
                      <small>
                        {String(j + 1).padStart(2, '0')} · {st.phase}
                      </small>
                      <b>{st.title}</b>
                    </button>
                    <div className="d-scr__m">
                      <img src={asset(st.img)} alt={st.title} loading="lazy" decoding="async" />
                      {st.note && (
                        <div className="d-scr__note">
                          <b>{st.note[0]}</b>
                          <span>{st.note[1]}</span>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <a className="d-scr__more" href={`#how-${MORE[i][0]}`} onClick={down(MORE[i][0])}>
                기능 자세히 보기 <span>{MORE[i][1]}</span>
                <i aria-hidden="true">↓</i>
              </a>
            </div>
          ))}
        </div>
        <div className="d-scr__deck">
          {SCENES.map((s, i) => (
            <div className={`d-scr__card ${i ? '' : 'is-at'}`} key={s.en}>
              <div className="d-scr__screen">
                {s.steps.map((st, j) => (
                  <View key={st.title} st={st} on={j === 0} next={i * PER + j + 1} />
                ))}
              </div>
              <div className="d-scr__bars" aria-hidden="true">
                {s.steps.map((st) => (
                  <i key={st.title} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
