(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const burger = $('.burger'), nav = $('#nav');
const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => menu(!nav.classList.contains('open'));
nav.onclick = e => e.target.closest('a') && menu(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

const btns = $$('#flt button'), works = $$('.work'), list = $('#works');
btns.forEach(b => b.onclick = () => {
  const f = b.dataset.f; let n = 0;
  btns.forEach(x => x.setAttribute('aria-pressed', x === b));
  works.forEach(w => { w.hidden = f !== 'all' && w.dataset.t !== f; if (!w.hidden) n++; });
  list.classList.toggle('some', f !== 'all');
  $('#say').textContent = `Showing ${n} projects`;
});
})();
