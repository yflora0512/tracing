/* 타임 다이얼 앞 정리: Service Flow의 여섯 단계가 어느 시각, 어떤 장면으로 나오는지 한 화면에 묶고 읽는 법을 알려 준다. */
const TIMES = [
  { time: '08:10', en: 'Morning', ko: '맞추고, 따라 한다.', when: '출근 전', flow: [['01', 'Fit Time'], ['02', 'Follow'], ['03', 'Connect']] },
  { time: '21:40', en: 'Night', ko: '재고, 겹쳐 읽는다.', when: '세안 후', flow: [['04', 'Check'], ['05', 'Care']] },
  { time: '07:49', en: 'Tomorrow', ko: '더하고, 이어 간다.', when: '다음 날 아침', flow: [['06', 'Review']] },
];
const STEPS = ['사용 전', '조작 → 화면 변화', '결과'];

export default function ScreensIntro() {
  return (
    <section className="d-pre" aria-label="화면 설명 안내">
      <div className="d-pre__head">
        <p className="d-pre__label" data-rise>MIRROR UI</p>
        <h2 data-rise>
          하루 세 번,
          <br />
          거울 화면이 바뀐다
        </h2>
        <p className="d-pre__body" data-rise>
          Service Flow의 여섯 단계를 실제 거울 화면으로 옮겼다. 시각마다 사용 전, 조작, 결과의 세 장면으로 나누어 화면이 어떻게 바뀌는지 따라간다.
        </p>
      </div>

      <ol className="d-pre__times">
        {TIMES.map((t, i) => (
          <li key={t.en} style={{ '--i': i }} data-rise>
            <p className="d-pre__time">
              {t.time} <small>{t.en}</small>
            </p>
            <h3>{t.ko}</h3>
            <p className="d-pre__when">{t.when}</p>
            <p className="d-pre__flow">
              {t.flow.map(([n, e]) => (
                <span key={n}>
                  <b>{n}</b> {e}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>

      <div className="d-pre__read" data-rise>
        <p className="d-pre__label">HOW TO READ</p>
        <ol>
          <li>
            <b>1</b>스크롤하면 다이얼이 돌아 다음 시각으로 넘어간다
          </li>
          <li>
            <b>2</b>시각마다 {STEPS.join(' · ')} 세 장면
          </li>
          <li>
            <b>3</b>
            <i className="d-pre__tap">TAP</i>을 누르면 다음 화면으로 넘어간다
          </li>
        </ol>
      </div>
    </section>
  );
}
