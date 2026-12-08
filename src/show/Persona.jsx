import { useEffect, useRef } from 'react';
import { asset } from './parts.jsx';
import Trail from './Trail.jsx';
import TX from './personaText.js';

/* 페르소나
   1025px 이상: 한 화면에 멈춰 있는 동안 같은 자리에서 한지우 ↔ 윤서진으로 바뀐다(스크롤·클릭). 글자는 Figma 외곽선(personaText.js).
   1024px 이하: 두 사람이 차례로 이어진다(실제 글자).
   글은 Figma에 적힌 그대로 둔다. */
const PEOPLE = [
  {
    key: 'day',
    time: '08:10',
    name: '한지우',
    age: '34세',
    job: '외국계 패션 디자이너',
    quote: ['시계를 계속 보지 않아도', '출근 시간 늦지 않게 화장을 잘 하고 싶어요'],
    alt: '트렌치코트를 입은 긴 머리의 여성, 한지우',
    rows: [
      ['PAIN POINT', ['건조한 부위가 밀리고 들떠서 화장 수정 시간이 길어진다.', '시간을 확인하면서 영상과 거울을 번갈아 보기가 번거롭다.']],
      ['NEEDS', ['출발 시각과 자신의 속도와 피부에 맞춘 단계별 안내가 필요하다.', '거울을 보면서 바로 따라 할 수 있는 위치·양 안내가 필요하다.']],
    ],
    service: ['시간 맞춤', '화장 안내'],
  },
  {
    key: 'night',
    time: '21:40',
    name: '윤서진',
    age: '45세',
    job: '금융 애널리스트',
    quote: ['퇴근 후 매일 밤, 관리하고 있지만', '내 피부에 맞고 건강해지는지 궁금해요'],
    alt: '회색 재킷을 입고 머리를 묶은 여성, 윤서진',
    rows: [
      ['PAIN POINT', ['복잡한 제품 사용 속에서 내 피부가 언제 편안했는지 모른다.', '피부 고민이 부위마다 달라 출근 화장부터 관리까지 어렵다.']],
      ['NEEDS', ['사용한 제품의 피부 변화를 간편하게 연결해 기록하고 싶습니다.', '출근부터 퇴근까지 하루의 피부 관리가 연계되는 경험을 하고싶다.']],
    ],
    service: ['데이터 분석 및 연결', '피부 확인', '맞춤 관리', '변화 확인/개선'],
  },
];

/* 24시간 중 위치 (08:10 → 0.34) */
const at = (t) => {
  const [h, m] = t.split(':').map(Number);
  return (h * 60 + m) / 1440;
};
const place = (x, y, w, h) => ({ '--x': x, '--y': y, '--w': w, '--h': h });
const KEYS = ['day', 'night'];
const TICKS = Array.from({ length: 25 }, (_, h) => h);

/** 같은 자리에서 바뀌는 글자 한 묶음. label은 그대로 남는다 */
function Slot({ k, n, label }) {
  return (
    <svg className={`d-ps__slot d-ps__slot--${k}`} viewBox="0 4369 1920 882" data-rise style={{ '--n': n }} aria-hidden="true">
      {label && <path className="d-ps__dt" d={TX.label[label]} />}
      {KEYS.map((p) => (
        <g className={`d-ps__v is-${p}`} key={p}>
          <path d={TX[p][k]} />
        </g>
      ))}
    </svg>
  );
}

const FROM = at(PEOPLE[0].time);
const TO = at(PEOPLE[1].time);
const DUR = 1500;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clock = (v) => {
  const m = Math.round((v * 1440) / 10) * 10;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/* 바뀌는 정도(--p: 0 한지우 ~ 1 윤서진) 하나로 시간 바·시각·사진이 같이 움직인다.
   스크롤로 가운데를 지나거나 누르면 바뀌고, 다시 누르거나 화면을 벗어나면 처음(한지우)으로 돌아온다. */
function Stage({ slots }) {
  const track = useRef(null);
  const time = useRef(null);
  const button = useRef(null);
  const turn = useRef(() => {});
  useEffect(() => {
    const t = track.current;
    const stage = t.firstElementChild;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let p = 0;
    let goal = 0;
    let zone = null;
    let anim = 0;
    let raf = 0;
    const paint = () => {
      stage.style.setProperty('--p', p.toFixed(4));
      time.current.textContent = clock(FROM + (TO - FROM) * p);
    };
    const stop = () => {
      cancelAnimationFrame(anim);
      stage.classList.remove('is-moving');
    };
    const set = (next, now = false) => {
      if (next === goal && !now) return;
      goal = next;
      stop();
      button.current.setAttribute('aria-label', goal ? '처음 페르소나(한지우)로 돌아가기' : '다음 페르소나(윤서진) 보기');
      if (now || reduced.matches) {
        p = goal;
        stage.classList.toggle('is-night', !!goal);
        paint();
        return;
      }
      const p0 = p;
      const dur = DUR * Math.max(0.45, Math.abs(goal - p0));
      let t0;
      stage.classList.add('is-moving');
      const step = (ms) => {
        t0 ??= ms;
        const k = Math.min(1, (ms - t0) / dur);
        p = p0 + (goal - p0) * ease(k);
        paint();
        if (k > 0.27) stage.classList.toggle('is-night', !!goal); // 글은 사진이 훑어질 때 함께 바뀐다
        if (k < 1) anim = requestAnimationFrame(step);
        else stop();
      };
      anim = requestAnimationFrame(step);
    };
    turn.current = () => set(goal ? 0 : 1);
    const check = () => {
      raf = 0;
      const travel = t.offsetHeight - stage.offsetHeight;
      if (travel <= 0) return;
      const r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) {
        if (goal || p) set(0, true); // 화면 밖에서 초기화
        zone = null;
        return;
      }
      const q = (r.top - t.getBoundingClientRect().top) / travel; // 멈춰 있는 구간 0~1
      const next = q > 0.5 ? 1 : q < 0.4 ? 0 : zone;
      if (zone !== null && next !== zone) set(next); // 구간을 지나는 순간에만 바꿔, 눌러서 바꾼 상태를 덮지 않는다
      zone = next;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      stop();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, []);
  return (
    <div className="d-ps__pin" ref={track}>
      <div className="d-ps__stage" style={{ '--from': FROM, '--to': TO }}>
        <Trail
          className="d-ps__tile d-at"
          data-rise
          style={place(239, 18, 445, 445)}
          copies={3}
          step={13 / 445}
          aria-hidden="true"
          onClick={() => turn.current()}
          layer={PEOPLE.map((p) => (
            <img className={`is-${p.key}`} key={p.key} src={asset(`design/persona-${p.key}.webp`)} alt="" width="972" height="1618" decoding="async" />
          ))}
        />
        {slots ? slots.top : <Slot k="quote" n={0} />}
        <div className="d-ps__rule d-at" data-rise style={place(756, 376.8, 914, 30.8)} aria-hidden="true">
          {TICKS.map((h) => (
            <i key={h} className={h % 6 ? '' : 'is-main'} style={{ left: `${(h / 24) * 100}%` }} />
          ))}
          <span className="d-ps__grow" />
          <span className="d-ps__now" />
          <span className="d-ps__clock" ref={time}>{clock(FROM)}</span>
          <svg className="d-ps__hrs" viewBox="756 4745.8 914 30.8">
            <path d={TX.hours} />
          </svg>
        </div>
        {slots ? slots.rest : (
          <>
            <Slot k="name" n={1} />
            <Slot k="meta" n={1} />
            <Slot k="pain" n={2} label="pain" />
            <Slot k="needs" n={3} label="needs" />
            <Slot k="service" n={4} label="service" />
          </>
        )}
        <button className="d-ps__hit" type="button" ref={button} aria-label="다음 페르소나(윤서진) 보기" onClick={() => turn.current()} />
      </div>
    </div>
  );
}

function Person({ p }) {
  return (
    <article className={`d-ps__half d-ps__half--${p.key}`}>
      <Trail
        className="d-ps__photo"
        data-rise
        copies={3}
        step={13 / 445}
        role="img"
        aria-label={p.alt}
        layer={<img src={asset(`design/persona-${p.key}.webp`)} alt="" width="972" height="1618" loading="lazy" decoding="async" />}
      />
      <p className="d-ps__quote" data-rise>
        {p.quote[0]}
        <br />
        {p.quote[1]}
      </p>
      <div className="d-ps__bar" data-rise style={{ '--at': at(p.time) }}>
        <p className="d-ps__time">{p.time}</p>
        <div className="d-ps__rule" aria-hidden="true">
          {TICKS.map((h) => (
            <i key={h} className={h % 6 ? '' : 'is-main'} style={{ left: `${(h / 24) * 100}%` }} />
          ))}
          <span className="d-ps__grow" />
          <span className="d-ps__now" />
        </div>
        <div className="d-ps__hours" aria-hidden="true">
          {['00', '06', '12', '18', '24'].map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
      </div>
      <div className="d-ps__who" data-rise>
        <h3>{p.name}</h3>
        <p>
          {p.age}
          <br />
          {p.job}
        </p>
      </div>
      <dl>
        {p.rows.map(([k, lines]) => (
          <div key={k} data-rise>
            <dt>{k}</dt>
            <dd>
              {lines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </dd>
          </div>
        ))}
        <div data-rise>
          <dt>SERVICE</dt>
          <dd className="d-ps__svc">
            <span>{p.service.join(' · ')}</span>
          </dd>
        </div>
      </dl>
    </article>
  );
}

/** Figma 517:24570 판: 같은 무대·같은 전환, 글자만 Figma 글자(Pretendard·SUIT) 그대로. slots = { top, rest } */
export function PersonaExact({ head, slots }) {
  return (
    <section className="d-ps" id="persona" aria-label="페르소나">
      {head}
      <Stage slots={slots} />
    </section>
  );
}

export default function Persona() {
  return (
    <section className="d-ps" id="persona" aria-label="페르소나">
      <h2 className="d-ps__head">
        <span className="d-live">persona</span>
        <svg className="d-at" data-rise style={place(240.67, 206.4, 63, 14)} viewBox={TX.head.vb} aria-hidden="true">
          <path d={TX.head.d} fill="#717171" />
        </svg>
      </h2>
      <Stage />
      <div className="d-ps__halves">
        {PEOPLE.map((p) => (
          <Person p={p} key={p.key} />
        ))}
      </div>
    </section>
  );
}
