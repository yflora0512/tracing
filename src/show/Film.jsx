import { useEffect, useRef, useState } from 'react';
import { asset } from './parts.jsx';

/* 실제 촬영본이 나오면 public/show/film.mp4 로 넣고 아래 값을 'film.mp4' 로 바꾼다. */
const FILM_SRC = null;

/** Photo that fills its box while overlays stay pinned to spots on the face / mirror (percent of the photo). */
export function UsePhoto({ src, alt, ratio = 0.8, fx = 0.5, fy = 0.25, children, className = '' }) {
  return (
    <div className={`use ${className}`}>
      <div className="use__box" style={{ '--r': ratio, '--fx': fx, '--fy': fy }}>
        <img src={asset(src)} alt={alt} decoding="async" />
        {children}
      </div>
    </div>
  );
}

/** 거울 위의 한 줄 안내 + 바를 위치 */
export function MorningUi({ text, em, after = '', step, pct }) {
  return (
    <>
      <div className="ui-line">
        <p>
          {text}
          <em>{em}</em>
          {after}
        </p>
        <i>
          <b style={{ width: `${pct}%` }} />
        </i>
        <span>{step}</span>
      </div>
      {after !== null && <span className="ui-spot" style={{ left: '66%', top: '35%' }} />}
    </>
  );
}

/** 얼굴 위에 겹친 원 */
export function NightUi() {
  return (
    <>
      <span className="ui-rings" style={{ left: '48.5%', top: '37.5%' }}>
        <i />
        <i />
        <i />
      </span>
      <span className="ui-ring" style={{ left: '56%', top: '22.5%' }} />
      <span className="ui-ring is-s" style={{ left: '57%', top: '47.5%' }} />
      <span className="ui-tag" style={{ left: '33%', top: '30.5%' }}>
        볼 · 건조 3단계
      </span>
    </>
  );
}

const SHOTS = [
  { at: 0, time: '08:10', line: '거울이 켜진다' },
  { at: 4, time: '', line: '한 줄을 따라 화장한다' },
  { at: 12, time: '', line: '아침의 기록이 저녁으로' },
  { at: 15, time: '21:40', line: '세안 후, 부위별로 잰다' },
  { at: 23, time: '07:49', line: '1분 일찍, 달라진 아침' },
  { at: 28, time: '', line: '' },
];
const LEN = 30;

export default function Film() {
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  const [pause, setPause] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    if (!on || pause || FILM_SRC) return undefined;
    let id;
    last.current = performance.now();
    const tick = (n) => {
      const d = (n - last.current) / 1000;
      last.current = n;
      setT((v) => Math.min(LEN, v + d));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [on, pause]);

  useEffect(() => {
    if (t >= LEN) {
      const id = setTimeout(() => setOn(false), 900);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [t]);

  const win = useRef(null);
  const root = useRef(null);
  const start = () => {
    const r = win.current.getBoundingClientRect();
    const o = root.current.getBoundingClientRect();
    root.current.style.setProperty('--clip', `inset(${r.top - o.top}px ${o.right - r.right}px ${o.bottom - r.bottom}px ${r.left - o.left}px)`);
    setT(0);
    setPause(false);
    setOn(true);
  };
  let k = 0;
  SHOTS.forEach((s, n) => {
    if (t >= s.at) k = n;
  });
  const s = SHOTS[k];
  const shot = (n) => `film__shot ${k === n ? 'is-on' : ''}`;

  return (
    <section ref={root} id="film" className={`film ${on ? 'is-playing' : ''}`} data-step="" aria-label="표지와 컨셉 필름">
      <div className="cov" aria-hidden={on}>
        <span className="cov__chip cov__chip--a"><img src={asset('photo/morning.jpg')} alt="" /></span>
        <button ref={win} type="button" className="cov__win" onClick={start} tabIndex={on ? -1 : 0} aria-label="컨셉 필름 30초 재생">
          <img src={asset('photo/hero.jpg')} alt="" />
          <span><i aria-hidden="true" /> Concept Film 0:30</span>
        </button>
        <span className="cov__chip cov__chip--b"><img src={asset('photo/night.jpg')} alt="" /></span>
        <h1 className="cov__h" aria-label="The Mirror That Remembers Your Day">
          <span><i>The</i><i>Mirror</i><i>That</i></span>
          <span><i>Remembers</i><i>Your Day</i></span>
        </h1>
        <p className="cov__foot"><span>하루를 이어서 기억하는 거울</span><span>Interaction Design 2026</span><span>22565053 조윤정 · 김승언 교수님</span></p>
      </div>
      {on && FILM_SRC && <video className="film__video" src={asset(FILM_SRC)} autoPlay controls playsInline onEnded={() => setOn(false)} />}
      {on && !FILM_SRC && (
        <div className="film__stage" data-shot={k}>
          <div className={`${shot(0)} film__shot--wake`}>
            <UsePhoto src="photo/hero.jpg" alt="" ratio={2000 / 1125} fx={0.85} fy={0.4} />
          </div>
          <div className={shot(1)}>
            <UsePhoto src="photo/morning.jpg" alt="">
              <MorningUi text="광대 위쪽에 " em="가볍게" after=" 두드려요" step="블러셔 3/4" pct={Math.max(10, Math.min(100, ((t - 4) / 8) * 100))} />
            </UsePhoto>
          </div>
          <div className={`${shot(2)} film__shot--sky`} />
          <div className={shot(3)}>
            <UsePhoto src="photo/night.jpg" alt="" fy={0.16}>
              <NightUi key={k === 3 ? 'on' : 'off'} />
            </UsePhoto>
          </div>
          <div className={shot(4)}>
            <UsePhoto src="photo/hero.jpg" alt="" ratio={2000 / 1125} fx={0.85} fy={0.4} />
            <div className="film__card">
              <span>오늘의 루틴</span>
              <b>07:49 시작</b>
              <i>기초 3분 → 4분</i>
            </div>
          </div>
          <div className={`${shot(5)} film__shot--logo`}>
            <p>
              Trac<span>:</span>ing
            </p>
          </div>
          <div className="film__cap" key={k}>
            {s.time && <b>{s.time}</b>}
            {s.line && <span>{s.line}</span>}
          </div>
          <div className="film__ctrl">
            <button type="button" onClick={() => setPause((v) => !v)}>
              {pause ? '재생' : '일시정지'}
            </button>
            <button type="button" onClick={() => setOn(false)}>
              건너뛰기
            </button>
          </div>
          <span className="film__bar" style={{ transform: `scaleX(${t / LEN})` }} />
        </div>
      )}
    </section>
  );
}
