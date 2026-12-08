/* 컨셉 포토 4칸 격자. 사진은 /concept-photos 에 01~07 번호 이름으로 넣으면 자동으로 들어간다.
   area = 사진 칸(행 / 열 / 행 끝 / 열 끝), cap = 글자 칸(행 / 열), at = 글자 위치, pos = 사진이 잘리는 기준점 */
const FILES = import.meta.glob('/concept-photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default', query: '?url' });
const find = (n) => Object.entries(FILES).find(([p]) => p.split('/').pop().split('.')[0] === n)?.[1];

const PHOTOS = [
  { n: '01', wide: true, area: '2 / 2 / 3 / 4', cap: '2 / 1', at: 'tl', title: 'Morning', sub: '08:10', pos: '50% 50%' },
  { n: '02', wide: true, area: '3 / 1 / 4 / 3', cap: '2 / 4', at: 'br', title: 'Make-up', sub: '한 줄을 따라', pos: '50% 50%' },
  { n: '03', area: '3 / 4 / 4 / 5', cap: '3 / 3', at: 'tl', title: 'Mirror', sub: '탁상 거울', pos: '50% 50%' },
  { n: '04', area: '4 / 2 / 5 / 3', cap: '4 / 1', at: 'bl', title: 'Scan', sub: '부위별로', pos: '50% 50%' },
  { n: '05', area: '5 / 1 / 6 / 2', cap: '4 / 3', at: 'tl', title: 'Detail', sub: '빛과 손끝', pos: '50% 50%' },
  { n: '06', wide: true, area: '5 / 3 / 6 / 5', cap: '4 / 4', at: 'br', title: 'Night', sub: '21:40', pos: '50% 50%' },
  { n: '07', wide: true, area: '6 / 2 / 7 / 4', cap: '6 / 1', at: 'tl', title: 'Next Morning', sub: '07:49', pos: '50% 50%' },
];
const EMPTY = ['1 / 3', '5 / 2', '6 / 4'];

export default function ConceptGrid() {
  return (
    <section className="cg" id="concept" aria-label="컨셉 포토">
      <div className="cg__grid" data-step="">
        <div className="cg__cell cg__logo" style={{ gridArea: '1 / 1' }}>
          Trac<span>:</span>ing
        </div>
        <div className="cg__cell cg__title" style={{ gridArea: '1 / 2' }}>
          <h2>Concept</h2>
        </div>
        <div className="cg__cell cg__cap is-tr" style={{ gridArea: '1 / 4' }}>One Day</div>
        {EMPTY.map((a) => (
          <div key={a} className="cg__cell cg__empty" style={{ gridArea: a }} aria-hidden="true" />
        ))}
        {PHOTOS.map((p) => {
          const url = find(p.n);
          return [
            <p key={`c${p.n}`} className={`cg__cell cg__cap is-${p.at} ${p.wide ? 'is-wide' : ''}`} style={{ gridArea: p.cap }}>
              <span>
                <i>{p.n}</i> {p.title}
                <br />
                {p.sub}
              </span>
            </p>,
            <figure key={p.n} className={`cg__cell cg__fig ${p.wide ? 'is-wide' : ''}`} style={{ gridArea: p.area }} data-step={p.n === '04' ? '' : undefined}>
              {url ? <img src={url} alt={`${p.title} 컨셉 포토`} loading="lazy" decoding="async" style={{ objectPosition: p.pos }} /> : <div className="cg__slot">{p.n}</div>}
            </figure>,
          ];
        })}
      </div>
    </section>
  );
}
