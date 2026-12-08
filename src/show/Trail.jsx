import { useEffect, useRef } from 'react';

/**
 * 같은 사진이 한쪽으로 밀려 겹치는 잔상 (Re'lilla Philosophy 방식).
 * - 화면에 들어오면 뒤쪽 사진이 차례로 펼쳐진다.
 * - 포인터를 펼쳐진 쪽으로 움직이면 더 벌어지고, 반대쪽으로 움직이면 한 장으로 모인다.
 * - 빠르게 스크롤하면 잠깐 더 길어진다.
 * layer: 사진 대신 겹칠 내용(페르소나 사진처럼 바뀌는 것)
 * dir: 1 = 오른쪽, -1 = 왼쪽 / copies: 뒤에 겹치는 장수 / step: 한 장 간격(사진 너비 대비)
 */
export default function Trail({ src, alt, dir = 1, copies = 5, step = 21 / 273, className = '', style, layer, ...rest }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    const layers = [...el.querySelectorAll('[data-i]')];
    const put = (img, s) => {
      img.style.transform = `translate3d(${dir * Number(img.dataset.i) * step * 100 * s}%, 0, 0)`;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      layers.forEach((l) => put(l, 1));
      return undefined;
    }
    const now = layers.map(() => 0);
    let seen = false;
    let hover = null;
    let kick = 0;
    let lastY = window.scrollY;
    let raf = 0;
    const frame = () => {
      raf = 0;
      kick *= 0.9;
      const goal = (seen ? (hover ?? 1) : 0) + (seen ? kick : 0);
      let moving = kick > 0.002;
      layers.forEach((l, n) => {
        const i = Number(l.dataset.i);
        now[n] += (goal - now[n]) * Math.max(0.05, 0.16 - i * 0.015);
        if (Math.abs(goal - now[n]) > 0.001) moving = true;
        else now[n] = goal;
        put(l, now[n]);
      });
      if (moving) wake();
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        wake();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    const onScroll = () => {
      kick = Math.min(0.45, kick + Math.abs(window.scrollY - lastY) / 1600);
      lastY = window.scrollY;
      if (seen) wake();
    };
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      hover = (dir > 0 ? x : 1 - x) * 1.7;
      wake();
    };
    const onLeave = () => {
      hover = null;
      wake();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerdown', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointercancel', onLeave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointercancel', onLeave);
    };
  }, [dir, copies, step]);

  return (
    <div ref={box} className={`d-trail ${className}`} style={style} {...rest}>
      {Array.from({ length: copies }, (_, k) => copies - k).map((i) =>
        layer ? (
          <div key={i} data-i={i} className="d-trail__layer" style={{ '--i': i }} aria-hidden="true">
            {layer}
          </div>
        ) : (
          <img key={i} data-i={i} className="d-trail__copy" src={src} alt="" aria-hidden="true" decoding="async" />
        ),
      )}
      {layer ? <div className="d-trail__layer is-front">{layer}</div> : <img className="d-trail__front" src={src} alt={alt} decoding="async" />}
    </div>
  );
}
