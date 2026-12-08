import { useEffect } from 'react';

/**
 * 스크롤에 따라 콘텐츠가 아래에서 떠오른다.
 * - 대상: 글자(.d-t), 사진(.d-photo), [data-rise]. 로고·메뉴·그래프(.d-flow li)는 따로 움직이므로 뺀다.
 * - 화면 아래쪽 12% 안으로 들어오면 나타나고, 함께 들어온 것끼리는 위→아래, 왼쪽→오른쪽 순서로 조금씩 늦게 나온다.
 * - [data-rise-group](approach)은 한 줄씩 묶어, 전체가 보일 때 라벨→1~4줄 순서로 한 번에 나온다.
 * - 위로 올라가 화면 아래로 사라지면 처음 상태로 돌려, 다시 내려올 때 또 떠오른다.
 */
const ROW = 0.13; // 묶음 안에서 한 줄씩 늦어지는 시간(초)
const STEP = 0.11; // 순서마다 늦어지는 시간(초)
const pick = (root) =>
  [...root.querySelectorAll('.d-t > svg, .d-t > .d-live, .d-photo > *, [data-rise]')].filter((n) => !n.closest('.d-head, .d-flow li'));

export default function useRise(ref) {
  useEffect(() => {
    const root = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const every = pick(root);
    every.forEach((n) => n.classList.add('d-rise'));
    const all = every.filter((n) => !n.closest('[data-rise-group]'));
    const groups = [...root.querySelectorAll('[data-rise-group]')].map((g) => every.filter((n) => g.contains(n)));
    root.getBoundingClientRect(); // 시작 상태를 먼저 그린다
    const wide = window.matchMedia('(min-width: 1025px)');
    let raf = 0;
    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
      groups.forEach((nodes) => {
        const first = nodes.find((n) => !n.matches(wide.matches ? '.d-live' : 'svg'));
        const shown = first.classList.contains('is-in');
        const top = first.getBoundingClientRect().top;
        if (!shown && (top < vh * 0.68 || atEnd))
          nodes.forEach((n) => {
            const li = n.closest('li');
            n.style.transitionDelay = `${li ? 0.1 + ([...li.parentElement.children].indexOf(li) + 1) * ROW : 0}s`;
            n.classList.add('is-in');
          });
        else if (shown && top > vh + 60)
          nodes.forEach((n) => {
            n.classList.remove('is-in');
            n.style.transitionDelay = '';
          });
      });
      const coming = [];
      all.forEach((n) => {
        if (n.matches(wide.matches ? '.d-live, .d-ps__halves *' : 'svg, .d-ps__pin *')) return; // 지금 화면에서 안 쓰는 쪽
        const r = n.getBoundingClientRect();
        // 아직 숨은 것은 아래로 밀려 있으므로 원래 자리로 되돌려 판단한다
        const isIn = n.classList.contains('is-in');
        const top = r.top - (isIn ? 0 : parseFloat(getComputedStyle(n).translate.split(' ')[1]) || 0);
        if (!isIn && (top < vh * 0.88 || (atEnd && top < vh))) coming.push([n, top, r.left, top + r.height < 0]);
        else if (isIn && top > vh + 60) {
          n.classList.remove('is-in');
          n.style.transitionDelay = '';
        }
      });
      coming
        .sort((a, b) => (Math.abs(a[1] - b[1]) > 12 ? a[1] - b[1] : a[2] - b[2]))
        .forEach(([n, , , past], i) => {
          n.style.transitionDelay = past ? '0s' : `${Math.min(i, 7) * STEP}s`;
          n.classList.add('is-in');
        });
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      every.forEach((n) => {
        n.classList.remove('d-rise', 'is-in');
        n.style.transitionDelay = '';
      });
    };
  }, [ref]);
}
