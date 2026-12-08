import { useEffect, useRef } from 'react';

/**
 * 하루 흐름 원형 그래프.
 * 여섯 원이 첫 원 자리에 겹쳐 있다가, 그래프가 화면에 들어오면 한 번에 부드럽게 펼쳐진다.
 * 스크롤 속도와 관계없이 같은 시간·같은 곡선(design.css --dur, --ease)으로 움직인다.
 * 위로 올라가 그래프가 화면 아래로 사라지면 다시 겹쳐 둔다.
 */
const PEEK = 10 / 1920; // 겹쳤을 때 아래 원이 비치는 간격

export default function Flow({ head, children, ...rest }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    const discs = [...el.querySelectorAll('.d-flow__e')];
    const items = [...el.querySelectorAll('li')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ready = false;

    const measure = () => {
      const tops = discs.map((d) => d.offsetTop);
      const span = tops[tops.length - 1] - tops[0];
      const peek = Math.max(5, PEEK * el.clientWidth);
      items.forEach((li, i) => li.style.setProperty('--dy', `${i * peek - (tops[i] - tops[0])}px`));
      const half = discs[0].offsetHeight / 2;
      const vars = { '--dy-last': `${peek * (tops.length - 1) - span}px`, '--gt': `${tops[0] + half}px`, '--gh': `${span}px`, '--gl': `${discs[0].offsetLeft}px`, '--gw': `${discs[0].offsetWidth}px` };
      Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
    };
    const check = () => {
      const top = el.getBoundingClientRect().top + discs[0].offsetTop;
      const vh = window.innerHeight;
      const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
      if (top < vh * 0.56 || atEnd) el.classList.remove('is-stacked', 'is-still');
      else if (top > vh || !ready) el.classList.add('is-stacked', 'is-still'); // 화면 밖에서는 바로 접는다
      ready = true;
    };
    if (reduced) {
      el.classList.remove('is-stacked');
      el.classList.add('is-still');
    }
    measure();
    if (!reduced) check();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (!reduced) {
      window.addEventListener('scroll', check, { passive: true });
      window.addEventListener('resize', check);
    }
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  return (
    <section ref={box} className="d-flow is-stacked is-still" {...rest}>
      {head}
      {children}
    </section>
  );
}
