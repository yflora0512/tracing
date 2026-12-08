import { useEffect, useRef } from 'react';

/* 디자인 코어 밸류. 글은 Figma 컨셉 시트(279:549)에 적힌 그대로 둔다.
   겹쳐 있던 네 원이 화면에 들어오면 옆으로 펼쳐지고, 겹친 자리만 진하게 남는다. */
const VALUES = [
  ['Clear', '명료한', '한눈에', '알기 쉽게'],
  ['Guided', '안내하는', '따라 하기', '쉽게'],
  ['Adaptive', '맞추는', '상황과', '피부에 맞게'],
  ['Layered', '중첩되는', '중첩되는', '정보와 수치'],
];
/* 값마다 작은 그림: 또렷한 원 / 점선 길잡이 / 모양이 맞춰지는 원 / 겹친 원 */
const MARKS = [
  <circle className="is-fill" key="c" cx="40" cy="40" r="13" />,
  <>
    <path className="is-dash" d="M13 54A27 27 0 0 1 67 54" />
    <circle className="is-fill is-run" cx="13" cy="54" r="5" />
  </>,
  <>
    <ellipse className="is-dash" cx="40" cy="40" rx="27" ry="27" />
    <ellipse className="is-fit" cx="40" cy="40" rx="27" ry="15" />
  </>,
  [0, 1, 2].map((i) => <circle className="is-lay" key={i} cx={26 + i * 14} cy="40" r="18" style={{ '--n': i - 1 }} />),
];
const place = (x, y, w, h) => ({ '--x': x, '--y': y, '--w': w, '--h': h });

export default function Value() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    el.classList.add('is-stacked');
    const check = () => {
      const { top } = el.getBoundingClientRect();
      if (top < window.innerHeight * 0.66) el.classList.remove('is-stacked');
      else if (top > window.innerHeight) el.classList.add('is-stacked');
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);
  return (
    <section className="d-val" id="value" aria-label="디자인 코어 밸류">
      {/* Figma 517:24908: 가운데 정렬 라벨 + 파란 제목, 그 아래 네 원 */}
      <p className="d-val__label d-at is-center" style={place(0, 45, 1920, 26)} data-rise>DESIGN CORE VALUE</p>
      <h2 className="d-at is-center is-blue" style={place(0, 172, 1920, 72)} data-rise>매일을 쉽고 나답게</h2>
      <ol ref={ref} className="d-at" style={place(239, 470, 1442, 420)}>
        {VALUES.map(([en, ko, a, b], i) => (
          <li key={en} style={{ '--i': i }}>
            <svg className="d-val__ring" viewBox="0 0 420 420" aria-hidden="true">
              <circle cx="210" cy="210" r="209.5" />
            </svg>
            <div>
              <svg className="d-val__mark" viewBox="0 0 80 80" aria-hidden="true">{MARKS[i]}</svg>
              <h3>{en}</h3>
              <p className="d-val__ko">{ko}</p>
              <p className="d-val__s">
                {a}
                <br />
                {b}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
