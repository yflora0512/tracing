import { useEffect, useRef } from 'react';
import Screens from './Screens.jsx';
import Trail from './Trail.jsx';
import { asset } from './parts.jsx';
import { Part } from './Exact.jsx';
import useRise from './useRise.js';
import { PersonaSwitch, FlowExact, Dials, skipFlow, skipValue, skipDial, useRiseAll, useScrub, SkinGraph, LogoDraw, Motif, ValueRings, LayerStack, CardSwitch, ScanSeq, GuidePanel, HeroLogo, ChangeShow, ScanDone, HomeShow } from './Motion.jsx';
import { OV } from './exactData.js';
import './design.css';
import './exact.css';

/* 새 시안 Figma CpOLmCH54jW4JyKFpdLxxm 0:514 (1920×28467) → #/design
   좌표·글자는 시안 그대로(Exact.jsx), 그 위에 모션(Motion.jsx)을 얹는다.
   0–1080 커버 · 1080–8097 overview·approach·코어 밸류(원 펼침)·Service Flow(원 펼침)
   · 페르소나(고정 → 한지우↔윤서진) · 9356~ 로고·모티프·컬러·키비주얼·아침/점심/저녁(다이얼)·피부 그래프·목업 */
const C = [['hero-bg.jpg', 0, 1080]]; // 히어로: 로고만 뺀 시안(로고는 HeroLogo가 그림). 원본 통짜는 c0.jpg
const A = [['a0.jpg', 1080, 2000], ['a1.jpg', 3080, 2000], ['a2.jpg', 5080, 2000], ['a3.jpg', 7080, 1017]];
const END = 32036;
const B = Array.from({ length: 12 }, (_, i) => 9356 + 2000 * i).map((y, i) => [`b${i}.jpg`, y, Math.min(2000, END - y)]);
const B0 = 9356;
/* 아침 다이얼은 처음 모션(Screens.jsx: 화면에 멈춘 채 다이얼이 돌며 장면이 넘어감) 그대로.
   키비주얼 끝(14934) 뒤에서 시작하고, 끝나면 Morning Check 라벨(15450) + 283 = 15733부터 이어진다 (exact.css .d.x-dial) */
const B1_END = 15000;
const B2 = 15733;

/* 따로 뜨는 화면·사진: 시안에서 배경까지 함께 잘라 낸 자리 그대로 */
const ov = (key, alt, extra) => {
  const [x, y, w, h] = OV[key];
  return { src: `${key}.jpg`, x, y, w, h, alt, ...extra };
};
const IB = [
  ov('home', '거울 홈 화면', { key: 'home', render: (style, cls, g) => <HomeShow style={style} cls={cls} g={g} /> }),
  ov('ind2', '관심 지표 · 수분 낮음, 3일 연속', { scrub: true }),
  ov('ind1', '관심 지표 · 유분 보통, 3일 연속', { scrub: true }),
  ov('focus', '메이크업 가이드 화면'),
  ov('prod1', '파운데이션 브러시로 볼을 바르는 모습'),
  ov('prod2', '눈 화장을 하는 모습'),
  ov('prod3', '눈썹을 그리는 모습'),
  /* Skin Change: 앱 화면과 오른쪽 그래프 카드 3개가 한 번에 같이 뜬다 */
  ov('app1', '앱 피부 변화 화면', { g: 'skin-change' }),
  ov('app2', '앱 제품 스캔 화면'),
  ov('app3', '앱 제품 등록 화면'),
  ov('g1', '최근 4주 수분 그래프 · 완만한 상승', { g: 'skin-change' }),
  ov('g2', '최근 4주 수분 그래프 · 중간 고점 후 하락', { g: 'skin-change' }),
  ov('g3', '최근 4주 수분 그래프 · 하락 후 반등', { g: 'skin-change' }),
  ov('scan-ready', '피부 스캔 준비 화면', { key: 'scan-ready', render: (style, cls, g) => <ScanSeq style={style} cls={cls} g={g} /> }),
  ov('scan-result', '피부 스캔 결과 화면', { key: 'scan-result', render: (style, cls, g) => <ScanDone style={style} cls={cls} g={g} /> }),
  ov('change', '피부 변화 화면', { key: 'change', render: (style, cls, g) => <ChangeShow style={style} cls={cls} g={g} /> }),
  ov('routine', '루틴 설정 화면'),
  ov('m1', '화장대 위 거울 디바이스 목업'),
  ov('m2', '관심 지표 카드', { key: 'm2', render: (style, cls, g) => <CardSwitch style={style} cls={cls} g={g} /> }),
  ov('m3', '두 손으로 볼을 감싸고 웃는 모습', { still: true }),
  ov('m4', '화장 안내 문구', { key: 'm4', render: (style, cls, g) => <GuidePanel style={style} cls={cls} g={g} /> }),
  ov('m5', '겹친 원으로 표시된 피부 스캔 결과'),
];
const k = (v) => `calc(${v} * var(--k))`;
const sq = (x, y) => ({ left: k(x), top: k(y - 1080), width: k(273), height: k(273) });

export default function Design() {
  const root = useRef(null);
  useRise(root);
  useRiseAll(root);
  useScrub(root);
  useEffect(() => {
    document.title = 'Trac:ing — Every day, effortlessly you';
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="d-root x" id="d-top" ref={root}>
      <header>
        <h1 className="x-live">Trac:ing — Every day, effortlessly you</h1>
        <Part y0={0} y1={1080} tiles={C}>
          <HeroLogo />
        </Part>
      </header>
      <Part y0={1080} y1={8097} tiles={A} skip={(t) => skipFlow(t) || skipValue(t)}>
        {/* 사진 잔상: 시안 사진 자리 그대로 */}
        <Trail className="x-abs x-trail" style={sq(383, 1787)} src={asset('design/p2.jpg')} alt="물잔이 놓인 책상에서 메모를 하는 손" dir={1} copies={5} />
        <Trail className="x-abs x-trail" style={sq(677, 2464)} src={asset('design/p3.jpg')} alt="머리카락을 휘날리며 몸을 숙인 여성" dir={-1} copies={6} />
        <ValueRings y0={1080} />
        <FlowExact />
      </Part>
      <PersonaSwitch />
      {/* 컬러 코드(시안 Group 218, 12807–14132)와 Scale·Overlap·Intensity 카드 글자(11933–12481)는 떠오르지 않고 그대로, 카드 그래픽만 반복 */}
      <Part y0={B0} y1={B1_END} tiles={B} still={(t) => (t.y >= 12807 && t.y < 14132) || (t.y >= 11933 && t.y < 12481)}>
        {/* 로고타입: 가이드 선 → Trac:ing 외곽선이 그려지고 채워진다 */}
        <LogoDraw y={0} />
        {/* 디자인 모티프 카드: 내려와 화면에 들어오면 재생 */}
        <Motif y={11933 - B0} />
      </Part>
      <div className="d x-dial">
        <Screens />
      </div>
      {/* 맨 아래 푸터 글자는 화면 끝에 걸려 떠오름이 시작되지 않을 수 있어 그대로 둔다 */}
      <Part y0={B2} y1={END} tiles={B} skip={skipDial} imgs={IB} still={(t) => t.y > 31800}>
        {/* 점심·저녁 다이얼 (아침은 위 Screens) */}
        <Dials y0={B2} from={1} />
        {/* 피부 변화 그래프: 시안 1:2313 (800, 26674, 1030×505) */}
        {/* Personalized Care 겹친 원: 한 장씩 내려와 겹쳐 쌓인다 */}
        <LayerStack y0={B2} />
        <SkinGraph x={800} y={26674 - B2} s={1030 / 1158} />
      </Part>
    </div>
  );
}
