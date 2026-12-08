import { useEffect, useRef, useState } from 'react';
import { Board } from './Board.jsx';
import { SCENES } from './Screens.jsx';

/* 장면마다 새로 뜨는 다이얼 화면 + 그 장면의 화면들.
   다이얼 화면: Figma '시간 다이얼 · 위쪽 안'(427:1474) 첫 화면과 같은 위쪽 호(반지름 1500, 30분 = 4°) + 가운데 제목.
   화면에 들어오면 앞 장면 시각에서 이 장면 시각까지 호가 돌아온다. 선과 글자는 모두 SVG라 또렷하다. */
const R = 1500;
const TOP = 120; // 호 꼭대기(점) y
const CX = 960;
const CY = TOP + R;
const DEG = 4 / 30; // 1분 = 4/30°
const pt = (deg, r) => [CX + r * Math.sin((deg * Math.PI) / 180), CY - r * Math.cos((deg * Math.PI) / 180)];
const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function ArcDial({ from, to }) {
  const ref = useRef(null);
  const [cur, setCur] = useState(reduced() ? to : from);
  useEffect(() => {
    if (reduced()) return undefined;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        if (!e.isIntersecting) {
          if (e.boundingClientRect.top > 0) setCur(from); // 아래로 벗어나면 다시 돌 수 있게
          return;
        }
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / 1800);
          setCur(from + (to - from) * ease(p));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.45 },
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [from, to]);
  const ticks = [];
  const t0 = Math.ceil((cur - 200) / 7.5) * 7.5;
  for (let m = t0; m <= cur + 200; m += 7.5) {
    const d = (m - cur) * DEG;
    const big = Math.round(m) % 30 === 0;
    const [x1, y1] = pt(d, R - 14);
    const [x2, y2] = pt(d, R - (big ? 30 : 22));
    ticks.push(<line key={m} x1={x1} y1={y1} x2={x2} y2={y2} className={big ? 'is-big' : undefined} style={{ opacity: 1 - (Math.abs(m - cur) / 205) ** 2 }} />);
  }
  const labels = [];
  for (let m = Math.ceil((cur - 300) / 30) * 30; m <= cur + 300; m += 30) {
    if (Math.abs(m - to) < 25) continue; // 장면 시각 가까운 칸은 비운다(Figma와 같이)
    const d = (m - cur) / 30;
    const [x, y] = pt(d * 4, R + 34);
    labels.push(
      <text key={m} x={x} y={y} transform={`rotate(${d * 4} ${x} ${y})`} style={{ opacity: Math.max(0, 1 - Math.abs(d) * 0.13) }}>
        {clock(m)}
      </text>,
    );
  }
  const dk = (to - cur) * DEG;
  const [kx, ky] = pt(dk, R + 58);
  const near = Math.max(0, 1 - Math.abs(to - cur) / 90);
  return (
    <svg ref={ref} className="d-st__arc" viewBox="0 0 1920 470" role="img" aria-label={`시각 ${clock(to)}`}>
      {ticks}
      {labels}
      <text className="is-key" x={kx} y={ky} transform={`rotate(${dk} ${kx} ${ky})`} style={{ fontSize: 24 + 32 * near, fill: near > 0.5 ? '#3e8ede' : '#6f8193' }}>
        {clock(to)}
      </text>
      <circle cx={CX} cy={TOP} r="8" />
    </svg>
  );
}

function DialScreen({ scene, prev, night }) {
  return (
    <section className={`d-st ${night ? 'is-night' : ''}`} aria-label={`${scene.head[0]} ${clock(scene.time)}`}>
      <ArcDial from={prev.time} to={scene.time} />
      <div className="d-st__head" data-rise>
        <p className="d-st__label">{scene.head[0]}</p>
        <h2>
          {scene.head[1][0]}
          <br />
          {scene.head[1][1]}
        </h2>
        <p className="d-st__desc">
          {scene.head[2][0]}
          <br />
          {scene.head[2][1]}
        </p>
      </div>
    </section>
  );
}

/* 다이얼 화면 순서: (아침은 위 다이얼 구간) → 12:30 점심 → 21:40 저녁. Figma 439:12265 */
const LUNCH = {
  en: 'Lunch',
  time: 750,
  head: ['Lunch Check', ['점심, 손 안에서', '피부 변화를 확인한다'], ['거울 앞이 아니어도 앱으로 오전의 변화를 보고,', '새로 산 제품을 바로 등록합니다.']],
};

/** 아침 내용 → 12:30 다이얼 + 점심 내용 → 21:40 다이얼 + 저녁 내용 */
export default function Story() {
  const night = SCENES[1];
  return (
    <>
      <Board seg="Morning" />
      <DialScreen scene={LUNCH} prev={SCENES[0]} />
      <Board seg="Lunch" />
      <DialScreen scene={night} prev={LUNCH} />
      <Board seg="Night" />
    </>
  );
}
