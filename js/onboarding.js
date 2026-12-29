/* New client form (client-onboarding.html). Each field's name is the label shown in the email you receive. */
(() => {
'use strict';
const CONFIG = {
  email: 'info@sharperwebsites.com',
  formEndpoint: 'https://formsubmit.co/ajax/4a569a7b039c5bcb79ac2996a80d9726' // Ron's own inbox
};
const KEY = 'sharper-client-form';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('#onboard'), rows = $('#services'), say = $('.done', form), send = $('#send');

/* ---------- Services: add as many as needed ---------- */
const number = () => $$('.svcrow', rows).forEach((r, i, all) => {
  $('legend', r).textContent = `Service ${i + 1}`;
  const b = $('.remove', r); b.hidden = all.length === 1; b.setAttribute('aria-label', `Remove service ${i + 1}`);
});
const addService = (name = '', info = '') => {
  const r = $('#service-row').content.firstElementChild.cloneNode(true);
  $('[data-part=name]', r).value = name; $('[data-part=info]', r).value = info;
  $('.remove', r).onclick = () => { r.remove(); number(); save(); $('#add-service').focus(); };
  rows.append(r); number(); return r;
};
$('#add-service').onclick = () => { $('input', addService()).focus(); save(); };
const services = () => $$('.svcrow', rows).map(r => [$('[data-part=name]', r).value.trim(), $('[data-part=info]', r).value.trim()]);

/* ---------- Questions that depend on an earlier answer ---------- */
const answer = n => new FormData(form).get(n) || '';
const branch = () => $$('[data-if]', form).forEach(e => {
  const v = answer(e.dataset.if);
  e.hidden = 'is' in e.dataset ? !e.dataset.is.split('|').includes(v) : v === e.dataset.not;
});

/* ---------- Must-have questions: the site can't launch without them ----------
   Any question with data-key has to be answered. "I'm not sure" counts, and is flagged at the top of the email. */
const panel = $('#needed');
const field = q => $('input, select', q);
const asked = () => $$('[data-key]', form).filter(q => !q.closest('[hidden]'));
const missing = () => asked().filter(q => !answer(field(q).name).trim());
const unsure = () => asked().filter(q => /not sure|nobody/i.test(answer(field(q).name)));
const prompt = () => {
  const gaps = missing();
  $$('[data-key]', form).forEach(q => {
    const bad = gaps.includes(q); q.classList.toggle('miss', bad);
    $$('input, select', q).forEach(i => bad ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'));
  });
  $('ul', panel).replaceChildren(...gaps.map(q => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'link'; b.textContent = q.dataset.key;
    b.onclick = () => { q.scrollIntoView({ block: 'center' }); field(q).focus({ preventScroll: true }); };
    li.append(b); return li;
  }));
  panel.hidden = !gaps.length;
  return gaps.length;
};

/* ---------- Save as you type, on this device only ---------- */
const save = () => {
  const values = {};
  for (const [k, v] of new FormData(form)) if (v && k !== 'website') (values[k] ??= []).push(v);
  try { localStorage.setItem(KEY, JSON.stringify({ values, services: services() })); } catch { /* private browsing */ }
};
const forget = () => { try { localStorage.removeItem(KEY); } catch {} };
const start = d => {
  form.reset(); rows.replaceChildren();
  for (const e of form.elements) {
    const v = e.name && d?.values?.[e.name]; if (!v) continue;
    if (e.type === 'radio' || e.type === 'checkbox') e.checked = v.includes(e.value); else e.value = v[0];
  }
  (d?.services?.length ? d.services : [['', '']]).forEach(s => addService(...s));
  branch();
};
let draft = null; try { draft = JSON.parse(localStorage.getItem(KEY)); } catch {}
start(draft);
form.addEventListener('input', () => { branch(); save(); if (!panel.hidden) prompt(); });

/* ---------- Collect the answers, leaving out blanks and hidden questions ---------- */
const collect = () => {
  const out = new Map();
  for (const e of form.elements) {
    if (!e.name || e.name === 'website' || e.closest('[hidden]')) continue;
    if ((e.type === 'radio' || e.type === 'checkbox') && !e.checked) continue;
    const v = e.value.trim(); if (v) out.set(e.name, out.has(e.name) ? `${out.get(e.name)}, ${v}` : v);
  }
  services().filter(s => s[0] || s[1]).forEach(([n, i], x) => out.set(`Service ${x + 1}`, [n, i].filter(Boolean).join(': ')));
  return out;
};

$('#copy').onclick = async () => {
  const text = [...collect()].map(([k, v]) => `${k === 'email' ? 'Email' : k}: ${v}`).join('\n');
  try { await navigator.clipboard.writeText(text); say.textContent = 'Copied. You can paste your answers into an email or document.'; }
  catch { say.textContent = 'Your browser didn’t allow copying.'; }
};
$('#clear').onclick = () => {
  if (!confirm('Clear all your answers? This can’t be undone.')) return;
  forget(); start(); panel.hidden = true; $$('.miss', form).forEach(q => q.classList.remove('miss')); say.textContent = 'The form is clear.';
};

/* ---------- Send ---------- */
form.onsubmit = async e => {
  e.preventDefault();
  if (answer('website')) return; // spam trap
  if (prompt()) { say.textContent = ''; panel.scrollIntoView({ block: 'center' }); panel.focus({ preventScroll: true }); return; }
  const data = new FormData(), got = collect(), open = unsure().map(q => q.dataset.key);
  if (open.length) data.set('STILL NEEDED BEFORE LAUNCH', open.join(' | '));
  got.forEach((v, k) => data.set(k, v));
  data.set('_subject', 'Sharper Websites new client form: ' + got.get('Business name'));
  data.set('_template', 'table');
  data.set('_captcha', 'false');
  send.disabled = true; say.textContent = 'Sending. This can take up to two minutes, so please keep this page open.';
  try {
    const r = await fetch(CONFIG.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    const j = await r.json();
    if (!r.ok || String(j.success) !== 'true') throw 0;
    forget(); say.textContent = '';
    form.hidden = true; $('.toc').hidden = true;
    const t = $('#thanks'); t.hidden = false; t.focus({ preventScroll: true }); t.scrollIntoView();
  } catch {
    say.textContent = `That didn’t send, but your answers are still here. Try again, or choose “Copy my answers” and email them to ${CONFIG.email}.`;
  }
  send.disabled = false;
};
})();
