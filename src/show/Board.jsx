import { asset } from './parts.jsx';

/* Figma 최신 쇼잉 '시간 다이얼 · 위쪽 안'(439:12265)의 다이얼 아래 내용을 그대로 옮긴 판.
   좌표는 대지(1920) 기준 [x, y, w, h]. 다이얼(호 + 제목)은 웹 다이얼이 맡고, 여기는 그 아래 내용만.
   1025px 이상은 대지 비율 그대로, 그보다 좁으면 위에서 아래로 쌓는다. */
const IMG = (src, x, y, w, h, alt = '', bg = false) => ({ k: 'i', src: `design/board/${src}`, x, y, w, h, alt, bg });
const TXT = (x, y, w, en, title, desc, align = 'left') => ({ k: 't', x, y, w, en, title, desc, align });

export const SEGS = [
  {
    name: 'Morning',
    top: 800,
    h: 3200,
    items: [
      IMG('bg-focus.jpg', 0, 482, 1920, 1771, '', true),
      IMG('band.jpg', 0, 1889, 1920, 897, '', true),
      TXT(1343, 904, 520, 'Today Focus', '오늘 집중해야 할 피부 상태', ['최근 피부 기록을 바탕으로 부위별 피부 상태와', '주요 변화, 관심 지표의 추이를 안내해 맞춤형 ', '메이크업을 준비할 수 있도록 한다.']),
      IMG('home.png', 90, 1118, 1151, 653, 'HOME 화면 — 3일째 볼 수분이 줄고 있어요'),
      TXT(261, 2038, 560, 'Skin Trends', '한눈에 보는 나의 피부 고민', ['사용자의 피부 고민과 관심 지표를 중심으로 ', '변화 추이를 시각화하여, 지속적인 피부 상태의 ', '흐름을 한눈에 파악할 수 있도록 한다.']),
      IMG('card-a.png', 1283, 2137, 420, 394, '관심 지표 카드'),
      IMG('card-b.png', 823, 2298, 420, 394, '관심 지표 카드'),
      TXT(90, 2886, 600, 'Make up Guide', '나에게 맞춰지는 메이크업', ['사용하는 화장품과 오늘의 피부 상태에 맞춰 ', '단계별 행동 가이드와 영상을 제공하여, ', '쉽고 자연스럽게 메이크업을 이어갈 수 있도록 한다.']),
      IMG('makeup.png', 90, 3209, 1151, 653, 'Make Up 화면'),
      { k: 'c', x: 1749, y: 3177, text: 'eyebrow' },
      IMG('eyebrow.png', 1719, 3178, 201, 384, '눈썹 메이크업 장면'),
      IMG('cut-1.png', 1098, 3416, 333, 384, '메이크업 장면'),
      { k: 'c', x: 1438, y: 3414, text: 'eye' },
      IMG('eye.png', 1408, 3416, 333, 384, '아이 메이크업 장면'),
    ],
  },
  {
    name: 'Lunch',
    top: 4700,
    h: 2270,
    items: [
      IMG('ph-change.png', 205, 4798, 490, 944, '앱 변화 화면 — 최근 4주 수분 42'),
      IMG('water-a.png', 709, 5127, 388, 298, '최근 4주 수분 카드'),
      IMG('water-b.png', 709, 5380, 388, 298, '최근 4주 수분 카드'),
      TXT(200, 5778, 500, 'Skin Change', '오전 사이 달라진 피부', ['점심 시간, 핸드폰으로', '아침 이후의 수분 변화를 확인합니다.'], 'center'),
      IMG('ph-products.png', 1225, 5688, 490, 944, '앱 내 제품 화면'),
      IMG('ph-register.png', 715, 5710, 490, 900, '앱 제품 등록 화면 — 크림 블러셔 03 코랄 인식'),
      TXT(710, 6668, 500, 'Add Product', '새로 산 제품은 바로', ['바코드나 카메라로 찍어', '새 제품을 등록합니다.'], 'center'),
      TXT(1220, 6668, 500, 'My Products', '저녁 관리로 이어진다', ['등록한 제품은 내 제품에 쌓여', '밤의 관리와 내일 루틴에 반영됩니다.'], 'center'),
    ],
  },
  {
    name: 'Night',
    top: 8720,
    h: 3400,
    items: [
      TXT(1343, 8801, 520, 'Scan Ready', '오늘 확인할 피부부터', ['아침의 메이크업 기록을 이어 받아', '“볼이 3일째 건조해요”를 먼저 보여 주고,', '볼 · T존 · 턱 측정을 시작합니다.']),
      IMG('scan-ready.png', 90, 9006, 1151, 653, 'Scan Ready 화면 — 21:40'),
      /* 겹친 원: Figma 517:25002 — 아래로 갈수록 진해지는 원 다섯 장 + LOW → HIGH 축 */
      IMG('layered2.png', 130, 10080, 400, 360, '겹친 원 — 아래로 갈수록 진하고 많이 겹친 상태(LOW에서 HIGH)'),
      { k: 'c', x: 147, y: 10122, text: 'LOW', big: true },
      { k: 'c', x: 147, y: 10387, text: 'HIGH', big: true },
      IMG('scan-result.png', 679, 9895, 1151, 653, 'Scan Result 화면 — 볼 부위 상세'),
      IMG('change.png', 90, 10807, 1151, 653, 'Change 화면'),
      IMG('skin-change.png', 939, 11537, 891, 426, '피부 변화 사진'),
    ],
  },
];

const P = (v) => `calc(${v} * var(--k))`;

export function Board({ seg }) {
  const s = SEGS.find((x) => x.name === seg);
  return (
    <section className="d-bd" style={{ '--h': s.h }} aria-label={s.name}>
      {s.items.map((it, i) => {
        const pos = { left: P(it.x), top: P(it.y - s.top) };
        if (it.k === 'i')
          return (
            <img
              key={i}
              className={`d-bd__img ${it.bg ? 'is-bg' : ''}`}
              data-rise={it.bg ? undefined : ''}
              style={{ ...pos, width: P(it.w), height: P(it.h) }}
              src={asset(it.src)}
              alt={it.alt}
              loading="lazy"
              decoding="async"
            />
          );
        if (it.k === 'steps') return <Steps key={i} it={it} top={s.top} />;
        if (it.k === 'layer') return <Layer key={i} it={it} top={s.top} />;
        if (it.k === 'c')
          return (
            <p key={i} className={`d-bd__cap ${it.big ? 'is-big' : ''}`} data-rise style={pos}>
              {it.text}
            </p>
          );
        return (
          <div key={i} className={`d-bd__txt is-${it.align}`} data-rise style={{ ...pos, width: P(it.w) }}>
            <p className="d-bd__en">{it.en}</p>
            <h3>{it.title}</h3>
            <p className="d-bd__desc">
              {it.desc.map((l, j) => (
                <span key={j}>
                  {l}
                  {j < it.desc.length - 1 && <br />}
                </span>
              ))}
            </p>
          </div>
        );
      })}
    </section>
  );
}

/* Make up Guide 단계: 세로선 + 원 세 개(채움 · 테두리 · 연한 채움) + 사진 + 이름 */
function Steps({ it, top }) {
  const gap = it.h / it.items.length;
  return (
    <div className="d-bd__steps" style={{ left: P(it.x), top: P(it.y - top), height: P(it.h) }}>
      <i className="d-bd__line" style={{ top: P(gap / 2), height: P(it.h - gap) }} />
      {it.items.map(([name, src], j) => (
        <div key={name} className="d-bd__node" data-rise style={{ top: P(gap * j + gap / 2) }}>
          <b className={`d-bd__dot is-${j}`} />
          <img src={asset(`design/board/${src}`)} alt={`${name} 메이크업 장면`} loading="lazy" decoding="async" />
          <span className="d-bd__nm">
            <small>{String(j + 1).padStart(2, '0')}</small>
            {name}
          </span>
        </div>
      ))}
    </div>
  );
}

/* Layered Circle: 그라데이션 판 위 세로선 + 원 세 개. 원이 클수록 범위가 넓고, 안쪽 고리 수가 기간(겹친 날) */
const DAYS = [
  [3, '3일째 · 오늘', '범위가 가장 넓다'],
  [2, '2일째 · 어제', '조금 넓어졌다'],
  [1, '1일째 · 처음', '볼 일부에서 시작'],
];
function Layer({ it, top }) {
  return (
    <div className="d-bd__layer" data-rise style={{ left: P(it.x), top: P(it.y - top), width: P(it.w), height: P(it.h) }}>
      <p className="d-bd__lt">
        <span>Layered Circle</span>
        <span>겹쳐 읽는 피부 변화</span>
      </p>
      <svg viewBox="0 0 540 653" aria-label="원의 크기는 범위, 겹친 원의 수는 기간">
        <line x1="150" y1="200" x2="150" y2="540" />
        {DAYS.map(([n, t, sub], j) => {
          const cy = 200 + j * 170;
          const r = 14 + n * 6;
          return (
            <g key={n} className={`is-${j}`}>
              <circle className="o" cx="150" cy={cy} r={r} />
              {Array.from({ length: n - 1 }, (_, q) => (
                <circle key={q} className="in" cx="150" cy={cy} r={r - 7 * (q + 1)} />
              ))}
              <text x="214" y={cy - 4} className="t">{t}</text>
              <text x="214" y={cy + 24} className="s">{sub}</text>
            </g>
          );
        })}
        <text x="40" y="618" className="c">원의 크기 = 범위  ·  겹친 원의 수 = 기간</text>
      </svg>
    </div>
  );
}
