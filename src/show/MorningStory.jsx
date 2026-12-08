import { asset } from './parts.jsx';

/* Morning Check. Figma '시간 다이얼 · 위쪽 안'(427:1474) 대지를 그대로 옮긴 아침 이야기.
   (위쪽 호와 제목은 바로 앞 다이얼 구간이 맡는다) HOME + Today Focus → 파란 띠 위 Skin Trends 카드 두 장 → Make Up 화면.
   1025px 이상은 대지 좌표(1920 기준, 위 150 잘라 냄)에 맞춰 놓고, 그보다 좁으면 위에서 아래로 쌓는다. */
export default function MorningStory() {
  return (
    <section className="d-mc" aria-label="Morning Check">
      <img className="d-mc__home" data-rise src={asset('design/morning/home.jpg')} alt="HOME 화면 — 3일째 볼 수분이 줄고 있어요, 볼이 계속 건조해요" loading="lazy" decoding="async" />
      <div className="d-mc__txt d-mc__focus" data-rise>
        <p className="d-mc__en">Today Focus</p>
        <h3>오늘 집중해야 할 피부 상태</h3>
        <p className="d-mc__desc">
          최근 피부 변화에 따라
          <br />
          오늘의 주요 관리 포인트를 제안한다.
        </p>
      </div>
      <div className="d-mc__band">
        <img src={asset('design/morning/band.jpg')} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="d-mc__txt d-mc__trends" data-rise>
        <p className="d-mc__en">Skin Trends</p>
        <h3>한눈에 보는 나의 피부 고민</h3>
        <p className="d-mc__desc">
          사용자의 피부 고민과 관심 지표를 중심으로 변화 추이를 시각화하여,
          <br /> 지속적인 피부 상태의 흐름을 한눈에 파악할 수 있도록 한다.
        </p>
      </div>
      <img className="d-mc__card is-oil" data-rise src={asset('design/morning/card-oil.png')} alt="관심 지표 · 유분 보통, 3일 연속" loading="lazy" decoding="async" />
      <img className="d-mc__card is-water" data-rise src={asset('design/morning/card-water.png')} alt="관심 지표 · 수분 낮음, 3일 연속" loading="lazy" decoding="async" />
      <div className="d-mc__txt d-mc__make" data-rise>
        <p className="d-mc__en">Today Focus</p>
        <h3>오늘 집중해야 할 피부 상태</h3>
        <p className="d-mc__desc">
          최근 피부 변화에 따라
          <br />
          오늘의 주요 관리 포인트를 제안한다.
        </p>
      </div>
      <img className="d-mc__makeup" data-rise src={asset('design/voice/step1.jpg')} alt="Make Up 화면 — 광대 위쪽에 가볍게 두드려요" loading="lazy" decoding="async" />
    </section>
  );
}
