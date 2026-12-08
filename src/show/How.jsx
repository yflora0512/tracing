import { useEffect, useRef, useState } from 'react';
import { asset } from './parts.jsx';
import { WeekData, VoiceFilm, RecordData, GoalData, RoutineData, ChangeBand } from './HowData.jsx';

/* UX Solution: 시간대별 여섯 기능. 위 화면 설명(Screens)과 같은 무드(흰 바탕 · 보통 굵기 · 가는 파란 시각 · 점선)로,
   한 문장 → 하루 지도(세 시각 · 여섯 기능) → 시간대 장 → 기능마다 큰 단어 · 한 줄 설명 · 번호 달린 실제 화면 · 세 칸 설명.
   번호는 서비스 플로우(01 Fit Time ~ 06 Review)를 따르고, 화면은 Figma '미러 화면'(387:7344) 완성본 여섯 장.
   pins: [화면 대비 x%, y%, 제목, 설명] */
const CHAPTERS = [
  { id: 'morning', time: '08:10', en: 'Morning', ko: '출근 전, 맞추고 따라 한다.', range: [0, 3] },
  { id: 'night', time: '21:40', en: 'Night', ko: '세안 후, 재고 겹쳐 읽는다.', range: [3, 5] },
  { id: 'tomorrow', time: '07:49', en: 'Tomorrow', ko: '다음 날, 더하고 이어 간다.', range: [5, 6] },
];
const FEATURES = [
  {
    en: 'Fit Time',
    at: '08:10',
    title: '오늘 볼 것부터 먼저 보여 준다.',
    desc: '출근 시각과 어제 저녁의 기록을 겹쳐, 오늘 아침 신경 쓸 부위를 홈 화면 한 장에 모읍니다.',
    img: 'design/mirror/home.jpg',
    pins: [
      [15.3, 47.9, '부위 태그', '고민 부위와 단계를 얼굴 위에 바로 표시합니다.'],
      [63, 23.3, '오늘의 포커스', '가장 중요한 한 가지를 한 문장으로 보여 줍니다.'],
      [89.3, 17.2, '변화 알림', '며칠째 이어지는 변화를 먼저 알려 줍니다.'],
    ],
  },
  {
    en: 'Follow',
    at: '08:10',
    title: '바를 곳을 얼굴 위에 짚어 준다.',
    desc: '영역이 먼저 뜨고 점선이 뒤따릅니다. 화면을 읽지 않아도 손이 갈 곳을 압니다.',
    img: 'design/mirror/makeup.jpg',
    pins: [
      [19.8, 17.7, '한 줄 안내', '지금 할 행동과 남은 시간만 남겼습니다.'],
      [21.2, 50.4, '트레이싱 가이드', '바를 영역 → 점선 테두리 순서로 나타납니다.'],
      [63.3, 15.5, '제품 카드', '지금 쓰는 제품과 사용감을 얼굴 밖에 둡니다.'],
    ],
  },
  {
    en: 'Connect',
    at: '21:40',
    title: '아침의 기록이 저녁의 첫 줄이 된다.',
    desc: '쓴 제품, 고친 부위, 피부 상태가 저녁으로 넘어가 21:40 화면의 시작점이 됩니다.',
    img: 'design/mirror/scan-ready.jpg',
    pins: [
      [7, 50.1, '이어 받은 부위', '아침에 고친 볼을 가장 먼저 짚습니다.'],
      [63, 26, '피부 기록', '“볼이 3일째 건조해요”처럼 쌓인 기록을 읽어 줍니다.'],
      [63, 59, '관리 변화', '지금까지의 변화를 하나의 수치로 보여 줍니다.'],
    ],
  },
  {
    en: 'Check',
    at: '21:40',
    title: '부위마다 따로, 순서대로 잰다.',
    desc: '볼 → T존 → 턱 → 얼굴 전체. 지금 재는 부위가 얼굴과 목록에 함께 표시됩니다.',
    img: 'design/mirror/scan.jpg',
    pins: [
      [17.4, 16.2, '진행 안내', '자세와 남은 시간을 한 줄로 알려 줍니다.'],
      [33.9, 61.4, '측정 위치', '얼굴 위 기준선과 측정 중인 부위를 표시합니다.'],
      [63, 15.7, '측정 항목', '완료 · 진행 · 대기 상태를 부위별로 나눕니다.'],
    ],
  },
  {
    en: 'Care',
    at: '21:52',
    title: '겹친 원으로 읽고, 순서대로 돌본다.',
    desc: '원의 크기는 범위, 겹친 수는 기간입니다. 읽은 결과가 그대로 오늘의 관리 코스가 됩니다.',
    img: 'design/mirror/scan-result.jpg',
    pins: [
      [23.4, 50.4, '겹친 원', '크기 = 범위, 겹침 = 기간.'],
      [63, 15.5, '오늘 목표', '목표 수분 60까지의 흐름을 보여 줍니다.'],
      [63, 43.7, '관리 코스', '단계 · 제품 · 시간을 한 장씩 넘겨 봅니다.'],
    ],
  },
  {
    en: 'Review',
    at: '07:49',
    title: '1분을 더하면, 내일이 1분 당겨진다.',
    desc: '기록을 본 AI가 루틴을 고쳐 제안하고, 받아들이면 내일 시작 시각이 바로 바뀝니다.',
    img: 'design/mirror/routine.jpg',
    pins: [
      [5.4, 26, '단계 편집', '단계별 시간을 조절하고 추천을 함께 봅니다.'],
      [63, 34.4, 'AI 제안', '무엇을 더할지 한 문장으로 묻습니다.'],
      [64.9, 47.4, '바뀌는 값', '기초 3 → 4분, 시작 07:50 → 07:49.'],
    ],
  },
];
/* 여는 콜라주: 피부 · 제형 · 사용자 행위 컷. [사진, 위치(object-position), x%, y%, 너비(k), 비율, 라벨, 깊이] */
const COLLAGE = [
  ['photo/skin.jpg', '94% 12%', 6, 8, 230, '1', 'Skin · 볼', 0.5],
  ['photo/tex-ampoule.jpg', '50% 50%', 30, 2, 170, '1', 'Ampoule', 1.2],
  ['design/p5.jpg', '60% 40%', 76, 4, 250, '4 / 5', 'Follow · 쿠션', 0.7],
  ['photo/tex-cushion.jpg', '50% 50%', 88, 50, 190, '1', 'Cushion', 1.4],
  ['photo/morning.jpg', '60% 35%', 2, 55, 240, '4 / 5', '08:10 · 거울 앞', 0.9],
  ['photo/tex-cream.jpg', '50% 50%', 24, 76, 150, '1', 'Cream', 1.5],
  ['photo/night.jpg', '55% 30%', 66, 70, 220, '4 / 5', '21:40 · 스캔', 0.6],
  ['design/p4.jpg', '40% 45%', 48, 86, 140, '1', 'Lip', 1.1],
];
/* 장 머리 사진: 그 시각의 행위 컷 + 제형 컷 */
const CH_PICS = {
  morning: [['design/p5.jpg', '60% 40%', '쿠션을 두드리는 아침'], ['photo/tex-cushion.jpg', '50% 50%', '쿠션 제형']],
  night: [['photo/night.jpg', '55% 30%', '세안 후 피부 스캔'], ['photo/tex-ampoule.jpg', '50% 50%', '수분 앰플']],
  tomorrow: [['photo/morning.jpg', '60% 35%', '달라진 볼을 확인'], ['photo/tex-cream.jpg', '50% 50%', '보습 크림']],
};
const DATA = { 0: WeekData, 1: VoiceFilm, 2: RecordData, 4: GoalData, 5: RoutineData }; // 이 기능 뒤에 데이터 장면
const num = (i) => String(i + 1).padStart(2, '0');

function Feature({ f, i, refs }) {
  const [on, setOn] = useState(-1);
  return (
    <article className="d-how__f" id={`how-f${i + 1}`} ref={(el) => (refs.current[i] = el)}>
      <div className="d-how__txt">
        <p className="d-how__t" data-rise>
          <span>{num(i)}</span> {f.en}
          <em>{f.at} 화면</em>
        </p>
        <h4 data-rise>{f.title}</h4>
        <p className="d-how__desc" data-rise>{f.desc}</p>
        <ol className="d-how__legend">
          {f.pins.map(([, , t, d], j) => (
            <li key={t} className={on === j ? "is-on" : ""} onMouseEnter={() => setOn(j)} onMouseLeave={() => setOn(-1)} data-rise>
              <small>{j + 1}</small>
              <b>{t}</b>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </div>
      <figure className="d-how__screen" data-rise>
        <img src={asset(f.img)} alt={`${f.en} 화면`} loading="lazy" decoding="async" />
        {f.pins.map(([x, y, t], j) => (
          <button key={t} type="button" className={`d-how__pin ${on === j ? "is-on" : ""}`} style={{ left: `${x}%`, top: `${y}%` }} onMouseEnter={() => setOn(j)} onMouseLeave={() => setOn(-1)} onFocus={() => setOn(j)} onBlur={() => setOn(-1)} aria-label={t}>
            {j + 1}
          </button>
        ))}
      </figure>
    </article>
  );
}

export default function How() {
  const refs = useRef([]);
  const open = useRef(null);
  useEffect(() => {
    // 콜라주 사진이 깊이에 따라 다른 속도로 흐른다
    const el = open.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--p', ((window.innerHeight - r.top) / (window.innerHeight + r.height) - 0.5).toFixed(4));
    };
    const on = () => raf || (raf = requestAnimationFrame(tick));
    tick();
    window.addEventListener('scroll', on, { passive: true });
    return () => {
      window.removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="d-how" id="how" aria-label="UX Solution">
      <div className="d-how__open" ref={open}>
        <div className="d-how__collage" aria-hidden="true">
          {COLLAGE.map(([src, pos, x, y, w, ratio, label, depth]) => (
            <figure key={src + label} style={{ left: `${x}%`, top: `${y}%`, '--w': w, '--depth': depth, aspectRatio: ratio }} data-rise>
              <img src={asset(src)} alt="" loading="lazy" decoding="async" style={{ objectPosition: pos }} />
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
        <div className="d-how__opentxt">
          <p className="d-how__label" data-rise>UX SOLUTION</p>
          <h2 className="d-how__state" data-rise>
            세 시각에 이어지는
            <br />
            여섯 가지 기능
          </h2>
          <p className="d-how__sub" data-rise>피부를 읽고, 제품을 바르고, 다시 확인하는 하루. 각 시각에 거울이 무엇을 보여 주고 어떻게 안내하는지 화면으로 정리했습니다.</p>
        </div>
      </div>

      {CHAPTERS.map((c) => (
        <div className="d-how__ch" key={c.id} id={`how-${c.id}`}>
          {c.id === 'tomorrow' && <ChangeBand />}
          <header className="d-how__chh">
            <p className="d-how__time" data-rise>{c.time}</p>
            <div data-rise>
              <p className="d-how__t">
                {c.en} <span>{num(c.range[0])}
                {c.range[1] - c.range[0] > 1 ? `–${num(c.range[1] - 1)}` : ''}</span>
              </p>
              <h3>{c.ko}</h3>
            </div>
            <div className="d-how__chpics">
              {CH_PICS[c.id].map(([src, pos, cap]) => (
                <figure key={src} data-rise>
                  <img src={asset(src)} alt={cap} loading="lazy" decoding="async" style={{ objectPosition: pos }} />
                  <figcaption>{cap}</figcaption>
                </figure>
              ))}
            </div>
          </header>
          {FEATURES.slice(c.range[0], c.range[1]).map((f, k) => {
            const i = c.range[0] + k;
            const D = DATA[i];
            return (
              <div key={f.en}>
                <Feature f={f} i={i} refs={refs} />
                {D && <D />}
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}
