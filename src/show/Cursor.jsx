import { useEffect, useRef } from 'react';

/**
 * 커서 = 겹쳐진 원 두 장. 마우스가 있는 기기에서만 쓴다.
 * 움직이면 뒤의 원이 조금 늦게 따라와 벌어지고, 멈추면 다시 겹친다. 누를 수 있는 곳에서는 하나로 포개져 커진다.
 */
const GAP = 5; // 멈췄을 때 두 원이 어긋난 정도
const HIT = 'a, button, .d-ps__tile, [data-pick]';

export default function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const el = ref.current;
    const root = el.parentElement;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const [back, front] = el.children;
    const at = { x: 0, y: 0, gap: GAP, s: 1 };
    const ptr = { x: 0, y: 0 };
    let on = false;
    let hit = false;
    let down = false;
    let raf = 0;
    let last = 0;
    const frame = (t) => {
      raf = 0;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const goal = { x: ptr.x, y: ptr.y, gap: hit ? 0 : GAP, s: (hit ? 1.7 : 1) * (down ? 0.8 : 1) };
      let moving = false;
      for (const k in goal) {
        at[k] += (goal[k] - at[k]) * (still ? 1 : 1 - Math.exp(-dt * 13));
        if (Math.abs(goal[k] - at[k]) > 0.01) moving = true;
        else at[k] = goal[k];
      }
      front.style.transform = `translate3d(${ptr.x - at.gap}px, ${ptr.y}px, 0) scale(${at.s})`;
      back.style.transform = `translate3d(${at.x + at.gap}px, ${at.y}px, 0) scale(${at.s})`;
      if (moving) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const look = (t) => {
      hit = t instanceof Element && !!t.closest(HIT);
      el.classList.toggle('is-hit', hit);
    };
    const move = (e) => {
      if (e.pointerType === 'touch') return;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      if (!on) {
        on = true;
        Object.assign(at, ptr);
        root.classList.add('has-cursor');
        el.classList.add('is-on');
      }
      look(e.target);
      wake();
    };
    const leave = () => {
      on = false;
      el.classList.remove('is-on');
    };
    const press = (e) => {
      down = e.type === 'pointerdown';
      wake();
    };
    const scroll = () => {
      if (!on) return;
      look(document.elementFromPoint(ptr.x, ptr.y));
      wake();
    };
    const list = [['pointermove', move], ['pointerdown', press], ['pointerup', press], ['pointercancel', press], ['scroll', scroll]];
    list.forEach(([n, f]) => window.addEventListener(n, f, { passive: true }));
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-cursor');
      list.forEach(([n, f]) => window.removeEventListener(n, f));
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);
  return (
    <div ref={ref} className="d-cur" aria-hidden="true">
      <i />
      <i />
    </div>
  );
}
