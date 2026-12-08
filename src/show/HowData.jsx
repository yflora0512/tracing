import { useEffect, useRef, useState } from 'react';
import { asset } from './parts.jsx';

/* 기능 사이에 끼우는 데이터 장면. 숫자는 Figma '미러 화면'(387:7344)에 적힌 값만 쓴다.
   화면에 들어오면 한 번: 숫자가 차오르고, 막대가 서고, 선이 그려진다(.is-in). */
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useIn() {
  const ref = useRef(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (reduced()) {
      setIn(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setIn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}

function Count({ to, from = 0, on, dur = 1400, pad = 0 }) {
  const [v, setV] = useState(reduced() ? to : from);
  useEffect(() => {
    if (!on || reduced()) return undefined;
    let raf;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - (1 - p) ** 3;
      setV(Math.round(from + (to - from) * e));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, to, from, dur]);
  return <>{String(v).padStart(pad, '0')}</>;
}

function Head({ tag, title, desc }) {
  return (
    <div className="d-dat__head">
      <p className="d-how__t">
        <span>DATA</span> {tag}
      </p>
      <h4>{title}</h4>
      <p className="d-how__desc">{desc}</p>
    </div>
  );
}

/* 01 뒤: 관심 지표를 종류별로 (홈 화면의 수분 · 유분 · 트러블 탭).
   수분 32 · 평균 57과 부위 태그(볼 건조 · T존 · 트러블 2단계)는 Figma 홈 화면 값, 유분 · 트러블의 주간 값은 예시 */
const METRICS = [
  { id: 'water', name: '수분', area: '볼', max: 80, week: [66, 64, 68, 60, 56, 52, 32], avg: 57, state: '낮음', trend: '▼ 3일 연속', title: '사흘째, 볼 수분이 내려가고 있다.', read: '평균보다 25 낮아, 오늘 아침은 볼 보습부터 안내합니다.' },
  { id: 'oil', name: '유분', area: 'T존', max: 80, week: [48, 52, 50, 58, 62, 66, 70], avg: 58, state: '높음', trend: '▲ 4일 연속', title: 'T존 유분은 반대로 오르는 중.', read: '볼은 건조하고 T존은 번들거려, 부위마다 다른 제품을 고릅니다.' },
  { id: 'trouble', name: '트러블', area: '턱', max: 5, unit: '단계', week: [1, 1, 2, 2, 2, 3, 2], avg: 1.9, state: '2단계', trend: '— 유지', title: '턱 트러블은 2단계에서 멈춰 있다.', read: '커지지 않도록 가리는 대신, 저녁 관리 코스로 넘깁니다.' },
];
const DAYS = ['금', '토', '일', '월', '화', '수', '오늘'];
export function WeekData() {
  const [ref, on] = useIn();
  const [k, setK] = useState(0);
  const m = METRICS[k];
  const today = m.week[m.week.length - 1];
  return (
    <div className={`d-dat d-dat--metric ${on ? 'is-in' : ''}`} ref={ref}>
      <div className="d-dat__head">
        <p className="d-how__t">
          <span>DATA</span> 08:10 · 관심 지표
        </p>
        <h4>{m.title}</h4>
        <p className="d-how__desc">홈 화면의 관심 지표. 수분 · 유분 · 트러블을 부위별로 따로 재고, 일주일 흐름 위에 오늘을 겹쳐 봅니다.</p>
      </div>
      <div className="d-dat__tabs" role="tablist" aria-label="관심 지표 종류">
        {METRICS.map((x, i) => (
          <button key={x.id} type="button" role="tab" aria-selected={i === k} className={i === k ? 'is-on' : ''} onClick={() => setK(i)}>
            {x.name}
            <small>{x.area}</small>
          </button>
        ))}
      </div>
      <div className="d-dat__body d-dat__week">
        <div className="d-dat__sum">
          <p className="d-dat__big" key={m.id}>
            <Count to={today} on={on} dur={1000} />
            <small>
              오늘 {m.name}
              {m.unit ? ` (${m.unit})` : ''}
              <br />
              <span>주간 평균 {m.avg}</span>
            </small>
          </p>
          <p className="d-dat__state">
            <b>{m.state}</b> {m.trend}
          </p>
          <p className="d-dat__read">{m.read}</p>
        </div>
        <div className="d-dat__bars" style={{ '--avg': m.avg / m.max }}>
          <i className="d-dat__avg">
            <span>평균 {m.avg}</span>
          </i>
          {m.week.map((v, i) => (
            <span key={DAYS[i]} className={i === m.week.length - 1 ? 'is-now' : ''} style={{ '--h': v / m.max, '--i': i }}>
              <i />
              <em>{v}</em>
              <small>{DAYS[i]}</small>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 03 뒤: 아침에서 넘어온 피부 기록 (스캔 준비 화면) */
export function RecordData() {
  const [ref, on] = useIn();
  const C = 2 * Math.PI * 54;
  return (
    <div className={`d-dat ${on ? 'is-in' : ''}`} ref={ref}>
      <Head tag="21:40 · 피부 기록" title="아침의 기록이, 저녁의 숫자가 된다." desc="스캔 준비 화면의 피부 기록. 아침에 남긴 부위와 상태가 저녁 21:40의 출발점이 됩니다." />
      <div className="d-dat__body d-dat__rec">
        <div className="d-dat__ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="54" />
            <circle className="is-val" cx="60" cy="60" r="54" style={{ strokeDasharray: C, strokeDashoffset: on ? C * (1 - 0.71) : C }} />
          </svg>
          <p>
            <b>
              <Count to={71} on={on} />
              <small>%</small>
            </b>
            관리 변화
            <span>볼 수분 +6 회복</span>
          </p>
        </div>
        <ul>
          {[
            ['볼 건조 상태', '수분', 42, ''],
            ['붉은기 전체 증가', '홍조', 40, ''],
            ['쿠션 유지력', '유지', 13, '시간'],
          ].map(([k, u, v, s], i) => (
            <li key={k} style={{ '--i': i }}>
              <small>{k}</small>
              <b>
                <Count to={v} on={on} dur={1200 + i * 200} />
                {s && <em>{s}</em>}
              </b>
              <span>{u}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* 05 뒤: 겹친 원이 쌓이는 방식 + 오늘 목표 곡선 (스캔 결과 화면) */
export function GoalData() {
  const [ref, on] = useIn();
  return (
    <div className={`d-dat ${on ? 'is-in' : ''}`} ref={ref}>
      <Head tag="21:52 · 겹친 원 · 오늘 목표" title="겹칠수록 오래된 고민, 목표는 60." desc="스캔 결과 화면의 두 가지 읽기. 원의 크기는 범위, 겹친 수는 기간이고, 그래프는 수분 42에서 목표 60까지의 길입니다." />
      <div className="d-dat__body d-dat__goal">
        <figure className="d-dat__layers">
          <svg viewBox="0 0 360 200" aria-hidden="true">
            {[
              [70, 28, 0],
              [180, 28, 0],
              [180, 44, 1],
              [290, 28, 0],
              [290, 44, 1],
              [290, 62, 2],
            ].map(([cx, r, k], i) => (
              <circle key={i} cx={cx} cy="100" r={r} style={{ '--d': `${0.2 + i * 0.18}s`, '--k': k }} />
            ))}
          </svg>
          <figcaption>
            <span>1일</span>
            <span>2일</span>
            <span>3일</span>
          </figcaption>
        </figure>
        <figure className="d-dat__line">
          <p className="d-dat__big">
            <Count to={60} from={42} on={on} dur={1800} />
            <small>
              오늘 목표
              <br />
              <span>지금 42</span>
            </small>
          </p>
          <svg viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" y1="40" x2="400" y2="40" className="is-goal" />
            <path d="M8 128 C 120 124, 200 70, 392 40" className="is-path" pathLength="1" />
            <circle cx="8" cy="128" r="5" />
            <circle cx="392" cy="40" r="6" className="is-end" />
          </svg>
          <figcaption>
            <span>오늘</span>
            <span>내일</span>
            <span>3일 후</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

/* 06 뒤: 루틴 시간 막대. 기초 3 → 4분이 되면 시작이 07:50 → 07:49로 당겨진다 (끝 08:04는 그대로) */
const STEPS = [
  ['기초', 3],
  ['눈썹', 2],
  ['아이', 4],
  ['블러셔', 3],
  ['립', 2],
];
export function RoutineData() {
  const [ref, on] = useIn();
  const [grown, setGrown] = useState(reduced());
  useEffect(() => {
    if (!on || reduced()) return undefined;
    const id = setTimeout(() => setGrown(true), 1200);
    return () => clearTimeout(id);
  }, [on]);
  const span = 20; // 07:45 ~ 08:05
  return (
    <div className={`d-dat ${on ? 'is-in' : ''}`} ref={ref}>
      <Head tag="07:49 · 루틴" title="1분을 더하면, 시작이 1분 당겨진다." desc="루틴 설정 화면의 AI 제안. 끝나는 시각은 그대로 두고 기초 단계에 수분 앰플 1분을 더해, 내일 아침 시작이 07:49가 됩니다." />
      <div className="d-dat__body d-dat__routine">
        <p className="d-dat__big">
          <span className="d-dat__clock">07:{grown ? '49' : '50'}</span>
          <small>
            내일 시작
            <br />
            <span>총 {grown ? 15 : 14}분</span>
          </small>
        </p>
        <div className="d-dat__track" style={{ '--span': span }}>
          <div className="d-dat__segs" style={{ '--start': grown ? 4 : 5 }}>
            {STEPS.map(([n, m], i) => {
              const mm = i === 0 && grown ? 4 : m;
              return (
                <span key={n} className={i === 0 ? 'is-first' : ''} style={{ '--m': mm, '--i': i }}>
                  <b>{n}</b>
                  <small>{mm}분</small>
                </span>
              );
            })}
          </div>
          <p className="d-dat__ticks">
            {['07:45', '07:50', '07:55', '08:00', '08:05'].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}

/* 밤 → 다음 날 사이 전면 장면: 볼 피부 3단계 사진 위에 수분 곡선과 유리 카드.
   42(오늘) → 48(+6 회복) → 60(목표). DAY 1 · 3 · 7 라벨은 사진 세 칸에 붙인 예시 구간. */
const PTS = [
  ['DAY 1', 16.6, 42, '건조 · 각질'],
  ['DAY 3', 50, 48, '+6 회복'],
  ['DAY 7', 83.4, 60, '목표 도달'],
];
const yOf = (v) => 86 - ((v - 36) / (64 - 36)) * 44; // %: 36 → 86, 64 → 42 (카드 아래로 곡선이 지나가게)
export function ChangeBand() {
  const [ref, on] = useIn();
  // 장면 비율(1800:860)과 같은 viewBox라 선 굵기가 고르게 유지된다
  const P = (x, v) => `${x * 18} ${yOf(v) * 8.6}`;
  const d = `M ${P(0, 40)} C ${P(8, 41)}, ${P(11, 42)}, ${P(PTS[0][1], 42)} S ${P(40, 47)}, ${P(PTS[1][1], 48)} S ${P(74, 59)}, ${P(PTS[2][1], 60)} S ${P(96, 61)}, ${P(100, 61)}`;
  return (
    <section className={`d-chg ${on ? 'is-in' : ''}`} ref={ref} aria-label="피부 변화">
      <img className="d-chg__img" src={asset('photo/skin.jpg')} alt="건조한 볼이 7일에 걸쳐 촉촉해지는 세 단계" loading="lazy" decoding="async" />
      <div className="d-chg__grid" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} style={{ left: `${(i + 1) * (100 / 12)}%` }} />
        ))}
      </div>
      <svg className="d-chg__line" viewBox="0 0 1800 860" preserveAspectRatio="none" aria-hidden="true">
        <path d={d} pathLength="1" />
      </svg>
      <p className="d-chg__axis" aria-hidden="true">
        {[60, 50, 40].map((v) => (
          <span key={v} style={{ top: `${yOf(v)}%` }}>{v}</span>
        ))}
      </p>
      {PTS.map(([day, x, v, t], i) => (
        <p key={day} className="d-chg__pt" style={{ left: `${x}%`, top: `${yOf(v)}%`, '--i': i }}>
          <i />
          <span>
            <b>{v}</b> {t}
          </span>
        </p>
      ))}
      <p className="d-chg__days" aria-hidden="true">
        {PTS.map(([day]) => (
          <span key={day}>{day}</span>
        ))}
      </p>

      <div className="d-chg__head">
        <p className="d-how__t">
          <span>CHANGE</span> 볼 수분
        </p>
        <h3>
          기록할수록,
          <br />
          변화가 보인다.
        </h3>
        <p className="d-chg__sub">아침의 보정과 밤의 측정이 쌓여, 같은 부위의 변화가 하나의 곡선이 됩니다.</p>
      </div>

      <div className="d-chg__cards">
        <div className="d-chg__card">
          <p className="d-chg__ct">오늘 밤 관리 후</p>
          <ul>
            {[
              ['볼 수분', 6, '+', '', 0.6],
              ['관리 변화', 71, '', '%', 0.71],
              ['목표 수분', 60, '', '', 1],
            ].map(([k, v, pre, suf, w]) => (
              <li key={k} style={{ '--w': w }}>
                <small>{k}</small>
                <b>
                  {pre}
                  <Count to={v} on={on} />
                  {suf}
                </b>
                <i />
              </li>
            ))}
          </ul>
          <div className="d-chg__slide">
            <i />
            {PTS.map(([day]) => (
              <span key={day}>{day}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* 02 Follow 뒤: AI 음성 가이드를 영상처럼. Figma 1단계(420:11800) → 대화 모습(438:1118)
   화면에 들어오면 재생, 벗어나면 멈춤. 0–11초 반복: 가이드 → 말하기 → 아래에서 블루 안개 → 상단 가이드가 바뀐다 */
const V_LEN = 11;
const V_CH = [
  [0, '가이드 따라 하기'],
  [2.6, '말로 묻기'],
  [5, 'AI 답 · 가이드 수정'],
];
const V_SUB = [
  [2.6, 5, '나', '너무 진하게 된 것 같아요'],
  [5.4, 10.6, 'Trac:ing AI', '괜찮아요. 브러시를 한 번 털고, 광대 바깥쪽으로 두 번만 펴 발라 주세요.'],
];
export function VoiceFilm() {
  const ref = useRef(null);
  const [t, setT] = useState(reduced() ? 8 : 0);
  const [play, setPlay] = useState(!reduced());
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!vis || !play) return undefined;
    let raf;
    let last = performance.now();
    const step = (now) => {
      setT((v) => (v + (now - last) / 1000) % V_LEN);
      last = now;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [vis, play]);
  const sub = V_SUB.find(([a, b]) => t >= a && t < b);
  const typed = sub ? sub[3].slice(0, Math.ceil(((t - sub[0]) / 1.6) * sub[3].length)) : '';
  const listening = t >= 2.2 && t < 10.6;
  const talk = t >= 5; // 대화 화면(안개 + 바뀐 가이드)
  const ch = V_CH.reduce((k, c, i) => (t >= c[0] ? i : k), 0);
  const mmss = (s) => `00:${String(Math.floor(s)).padStart(2, '0')}`;
  return (
    <div className="d-dat d-dat--voice is-in" ref={ref}>
      <Head tag="08:10 · 음성 가이드" title="막히면, 거울에게 말하면 된다." desc="손이 바쁜 화장 중에는 말로 묻습니다. 어려움을 말하면 AI가 답하고, 상단 가이드가 그 자리에서 바뀝니다." />
      <div className="d-voice">
        <div className={`d-voice__frame ${talk ? 'is-talk' : ''}`} style={{ '--talk': talk ? 1 : 0 }}>
          <img src={asset('design/voice/step1.jpg')} alt="메이크업 1단계 화면 — 광대 위쪽에 가볍게 두드려요" />
          <img className="d-voice__b" src={asset('design/voice/talk.jpg')} alt="AI 대화 화면 — 바깥쪽으로 두 번만 펴 발라요" />
          <i className="d-voice__haze" aria-hidden="true" />
          <span className={`d-voice__guide ${t >= 5.6 && t < 9.5 ? 'is-on' : ''}`} aria-hidden="true">
            <em>말한 대로 가이드가 바뀜</em>
          </span>
          <span className={`d-voice__mic ${listening ? 'is-on' : ''}`} aria-hidden="true" />
          {sub && (
            <p className={`d-voice__sub ${sub[2] === '나' ? 'is-me' : ''}`} key={sub[0]}>
              <small>{sub[2]}</small>
              {typed}
            </p>
          )}
        </div>
        <div className="d-voice__bar">
          <button type="button" onClick={() => setPlay((p) => !p)} aria-label={play ? '일시정지' : '재생'}>
            {play ? '❚❚' : '▶'}
          </button>
          <div className="d-voice__track" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setT(((e.clientX - r.left) / r.width) * V_LEN); }}>
            <i style={{ width: `${(t / V_LEN) * 100}%` }} />
            {V_CH.map(([a, name], i) => (
              <span key={name} className={i === ch ? 'is-at' : ''} style={{ left: `${(a / V_LEN) * 100}%` }}>
                {name}
              </span>
            ))}
          </div>
          <time>
            {mmss(t)} / {mmss(V_LEN)}
          </time>
        </div>
      </div>
    </div>
  );
}
