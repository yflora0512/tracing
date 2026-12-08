import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import FlowDemo from './FlowDemo.jsx';
import Film, { MorningUi, NightUi, UsePhoto } from './Film.jsx';
import { SkinChange } from './Photo.jsx';
import { CONNECT_TILES } from './Appendix.jsx';
import { MirrorShot, Reveal, asset } from './parts.jsx';
import ConceptGrid from './ConceptGrid.jsx';
import './show.css';
import './x.css';
import './core.css';

/* 5분 발표판 v2
   기획 흐름: Plus X (질문 → 해결 → 장면 → 결과)
   화면 구성: UNIX Web(여백·벌린 단어·쌓인 마무리) + Re'lilla(쌓이는 번호 패널·괄호 라벨) + Stella(동사 제목·태그·사진 반반) */

const MORNING = [
  { phase: '사용 전', title: '거울이 먼저 알려 준다', img: 'home.png', desc: '어제 저녁 기록으로 “볼이 계속 건조해요”를 먼저 보여 줍니다.', hotspot: { l: 91.6, t: 24.2, w: 5.8, h: 7.6, label: '메이크업', tip: 'left' } },
  { phase: '조작 → 화면 변화', title: '지금 할 행동 한 줄', img: 'makeup.png', desc: '얼굴 위에는 한 줄만. 제품과 영상은 얼굴 밖으로 옮겼습니다.', hotspot: { l: 72.3, t: 89.2, w: 17.1, h: 6.4, label: '다음 단계', tip: 'top' } },
  { phase: '결과', title: '보정 부위까지 기록', live: { path: '/mirror/makeup/done', w: 1440, h: 817 }, desc: '고친 부위와 걸린 시간이 저녁으로 넘어갑니다.' },
];
const NIGHT = [
  { phase: '사용 전', title: '오늘 볼 것부터', img: 'scan-ready.png', desc: '아침 기록을 이어 받아 “볼이 3일째 건조해요”로 시작합니다.', hotspot: { l: 63.1, t: 88.2, w: 26.3, h: 7.4, label: '스캔 시작', tip: 'top' } },
  { phase: '조작 → 화면 변화', title: '부위별로 측정', img: 'scan-progress.png', auto: 3200, desc: '볼 → T존 → 턱 순서로 자동 측정합니다.' },
  { phase: '결과', title: '겹친 원으로 읽기', img: 'scan-result.png', desc: '클수록 넓고, 겹칠수록 오래된 고민입니다.' },
];
const applied = (a, b) => (
  <div className="applied" style={{ left: '64.6%', top: '54%', width: '23.2%' }}>
    <b>{a}</b>
    <span>{b}</span>
  </div>
);
const ROUTINE = [
  { phase: '사용 전', title: 'AI가 1분을 제안한다', img: 'routine.png', desc: '“기초에 수분 앰플 1분을 더할까요?”', hotspot: { l: 64.9, t: 72.8, w: 11, h: 5.4, label: '추가', tip: 'top' } },
  { phase: '조작 → 화면 변화', title: '내일 루틴에 반영', img: 'routine.png', overlay: applied('✓ 추가됨', '기초 3분 → 4분'), desc: '기초 단계가 1분 늘어납니다.', hotspot: { l: 63.1, t: 89.4, w: 26.3, h: 6.2, label: '저장', tip: 'top' } },
  { phase: '결과', title: '07:49, 달라진 아침', img: 'routine.png', overlay: applied('✓ 저장됨', '내일 아침 07:49 시작'), desc: '07:50이 07:49로. 하루가 다시 아침으로 이어집니다.' },
];


const ASKS = [
  ['아침', '바쁜 출근 시간에 화장을 잘 할 수 있을까?', '시간을 맞추고, 한 줄로 안내한다', '01'],
  ['저녁', '내 피부에 맞는 관리를 하고 있을까?', '아침 기록을 이어 받아 부위별로 잰다', '02 · 03'],
  ['내일', '매일의 관리로 바라던 피부에 가까워졌을까?', '결과를 다음 날 루틴에 더한다', '04'],
];

const NAV = [['film', 'Film'], ['overview', 'Overview'], ['concept', 'Concept'], ['approach', 'Approach'], ['scenes', 'Scenes'], ['days', '14 Days']];

/** 화면 이동 지점. 쌓이는 패널은 sticky라 자연 위치를 높이로 계산한다. */
const HEAD = () => document.querySelector('.k-head').offsetHeight;
function stops() {
  const out = [];
  document.querySelectorAll('[data-step]').forEach((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (el.id === 'scenes' && window.innerWidth > 1024) {
      let y = top;
      [...el.children].forEach((p) => {
        out.push(Math.round(y - parseFloat(getComputedStyle(p).top)));
        y += p.offsetHeight + parseFloat(getComputedStyle(p).marginBottom);
      });
    } else out.push(Math.max(0, Math.round(top - (el.id === 'film' ? 0 : HEAD()))));
  });
  return out;
}
const jump = (id) => (e) => {
  e.preventDefault();
  const el = document.getElementById(id);
  window.scrollTo({ top: id === 'film' ? 0 : el.getBoundingClientRect().top + window.scrollY - HEAD(), behavior: 'smooth' });
};

function Head() {
  const [solid, setSolid] = useState(false);
  const [cur, setCur] = useState('film');
  useEffect(() => {
    const on = () => {
      setSolid(window.scrollY > 40);
      let c = 'film';
      NAV.forEach(([id]) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) c = id;
      });
      setCur(c);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`k-head ${solid ? 'is-solid' : ''}`}>
      <a className="k-head__logo" href="#top" onClick={jump('film')} aria-label="Trac:ing 처음으로">
        Trac<span>:</span>ing
      </a>
      <p>
        Desk Beauty Mirror
        <br />
        &amp; Mobile App
      </p>
      <nav aria-label="바로가기">
        {NAV.map(([id, l]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)} className={cur === id ? 'is-on' : ''} aria-current={cur === id ? 'true' : undefined}>
            {l}
          </a>
        ))}
        <i aria-hidden="true" />
        <a href="#/appendix">Appendix</a>
        <a href="#/screens">
          Prototype <Icon name="arrowUpRight" size={13} />
        </a>
      </nav>
    </header>
  );
}

/** 번호 패널: 다음 장면이 덮으면 위쪽에 번호 띠만 남는다. */
function Panel({ i, en, time, verb, tags, photo, dark, children }) {
  return (
    <article className={`pn ${dark ? 'is-dark' : ''}`} style={{ '--i': i }}>
      <div className="pn__bar">
        <span>
          <b>0{i + 1}</b>
          {en}
        </span>
        <i>{verb.join(' ')}</i>
        <time>{time}</time>
      </div>
      <div className="pn__body">
        <div className="pn__photo">
          {photo}
        </div>
        <div className="pn__main">
          <div className="pn__top">
            <h2>
              {verb.join(' ')}
            </h2>
            <ul>
              {tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="pn__demo">{children}</div>
        </div>
      </div>
    </article>
  );
}

function Connect() {
  const [sel, setSel] = useState('skin');
  const t = CONNECT_TILES.find((x) => x.key === sel);
  return (
    <div className="cn">
      <div className="cn__screen">
        <MirrorShot src="scan-ready.png" alt="저녁 스캔 준비 화면 · 중요 피부 기록" />
        <span style={{ top: `${t.row - 2.6}%` }} aria-hidden="true" />
      </div>
      <div className="cn__tiles" role="group" aria-label="아침 기록">
        {CONNECT_TILES.map((x) => (
          <button key={x.key} type="button" aria-pressed={sel === x.key} className={sel === x.key ? 'is-on' : ''} onClick={() => setSel(x.key)}>
            <b>{x.big}</b>
            <span>{x.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Core() {
  useEffect(() => {
    document.title = 'Trac:ing — 하루를 이어서 기억하는 거울';
    window.scrollTo(0, 0);
    const onKey = (e) => {
      if (e.key !== 'PageDown' && e.key !== 'PageUp') return;
      e.preventDefault();
      const y = window.scrollY;
      const all = stops();
      const to = e.key === 'PageDown' ? all.find((v) => v > y + 8) : all.filter((v) => v < y - 8).pop();
      if (to !== undefined) window.scrollTo({ top: to, behavior: 'smooth' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="show x core" id="top">
      <Head />
      <Film />

      <section className="ap" id="overview">
        <div className="ap__lead" data-step="">
        <p className="lb">( Overview )</p>
        <Reveal className="ap__main">
          <h2>
            시간이 없는 아침,
            <br />
            기억나지 않는 저녁.
          </h2>
          <p className="ap__fact">
            <b>67.1%</b>
            30·40대 직장인 여성이 출근 준비 시간 부족을 경험
            <i>통계청, 《생활 시간 조사》 2025.07.28</i>
          </p>
        </Reveal>
        <span className="ap__img" aria-hidden="true">
          <img src={asset('photo/product.jpg')} alt="" loading="lazy" />
        </span>
        </div>
      </section>

      <ConceptGrid />

      <section className="ap" id="approach">
        <ol className="ap__rows" data-step="">
          {ASKS.map(([w, q, s, n], k) => (
            <Reveal as="li" key={w} delay={k * 90}>
              <span>
                {w}
                <i>Scene {n}</i>
              </span>
              <p>{q}</p>
              <b>{s}</b>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="stack" id="scenes" data-step="">
        <Panel
          i={0} en="Morning" time="08:10" verb={['맞추고,', '따라 한다.']} tags={['출근 시각', '행동 한 줄', '보정 기록']}
          photo={<UsePhoto src="photo/morning.jpg" alt="거울에 뜬 한 줄 안내를 보며 블러셔를 두드리는 사용자" fx={0.86} fy={0.2}><MorningUi text="광대 위쪽에 " em="가볍게" after=" 두드려요" step="블러셔 3/4" pct={62} /></UsePhoto>}
        >
          <FlowDemo steps={MORNING} label="아침 메이크업 흐름" variant="cinema" />
        </Panel>
        <Panel
          i={1} en="Connect" time="08:10 → 21:40" verb={['아침이,', '저녁을 연다.']} tags={['피부 상태', '보정 부위', '쿠션 13시간']}
          photo={<div className="dusk"><UsePhoto src="photo/hero.jpg" alt="" ratio={2000 / 1125} fx={0.66} fy={0.4} /><UsePhoto src="photo/night.jpg" alt="아침의 사용자가 저녁의 사용자로 이어지는 장면" fx={0.45} fy={0.16} className="dusk__n" /></div>}
        >
          <Connect />
        </Panel>
        <Panel
          i={2} en="Night" time="21:40" verb={['재고,', '겹쳐 읽는다.']} tags={['볼 · T존 · 턱', '크기 = 범위', '겹침 = 기간']} dark
          photo={<UsePhoto src="photo/night.jpg" alt="세안 후 부위별 피부 스캔을 받는 사용자" fx={0.45} fy={0.16}><NightUi /></UsePhoto>}
        >
          <FlowDemo steps={NIGHT} label="저녁 피부 스캔 흐름" variant="cinema" />
        </Panel>
        <Panel
          i={3} en="Tomorrow" time="07:49" verb={['더하고,', '이어 간다.']} tags={['AI 제안', '수분 앰플 +1분', '루틴 반영']}
          photo={<><UsePhoto src="photo/hero.jpg" alt="다음 날 아침 같은 자리에서 거울을 보는 사용자" ratio={2000 / 1125} fx={0.68} fy={0.4} /><div className="film__card"><span>오늘의 루틴</span><b>07:49 시작</b><i>기초 3분 → 4분</i></div></>}
        >
          <FlowDemo steps={ROUTINE} label="루틴 조정 흐름" variant="cinema" />
        </Panel>
      </section>

      <section className="dy" id="days" data-step="">
        <div className="dy__head">
          <p className="lb">( 14 Days )</p>
          <h2>
            볼 수분 <em>32</em><i aria-hidden="true" /><em>58</em>
          </h2>
        </div>
        <SkinChange />
      </section>

      <section className="cl" data-step="">
        <Reveal className="cl__stack">
          {[['See You', '08:10', '시간을 맞추고'], ['Tomorrow', '21:40', '부위별로 재고'], ['Morning', '07:49', '내일로 이어 간다']].map(([w, t, k]) => (
            <p key={w}>
              <b>{w}</b>
              <span>{t}</span>
              <span>{k}</span>
            </p>
          ))}
        </Reveal>
        <p className="cl__logo">
          Trac<span>:</span>ing
        </p>
        <footer className="cl__foot">
          <p>Interaction Design 2026 · 22565053 조윤정 · 김승언 교수님</p>
          <p>인물 · 제품 · 피부 사진은 AI 콘셉트 이미지, 14일 수치는 콘셉트 값입니다.</p>
          <a href="#/appendix">( Appendix → )</a>
        </footer>
      </section>
    </div>
  );
}
