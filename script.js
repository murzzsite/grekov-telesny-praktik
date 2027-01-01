const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/X764UHY43V';

// Only attribute a lead to one of this site's published checklist links.
// Do not forward visitor-supplied query strings or store identifiers.
function tagChecklistLead(lead) {
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return;
  const labels = new Map([
    ["max_1/channel", "MAX · Москвичка · Московская Афиша"],
    ["max_2/channel", "MAX · Афиша Москва"],
    ["max_3/channel", "MAX · Будет лучше. Психология и саморазвитие"],
    ["max_4/channel", "MAX · Cтиль, психология, быт · Womans"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  if (channel) lead['Метка источника'] = channel;
}
const TG_LINK = 'https://t.me/kineziolog_msk';
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 30);
  addEventListener('scroll', fb, { passive: true }); fb();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // позвоночник: позвонки вдоль S-кривой, наклон по касательной
  function spine(svg, N, W, nodes) {
    const H = 520, cx = W / 2, amp = W * 0.14;
    const d = 'M' + cx + ' 20 C ' + (cx + amp * 2.2) + ' 130, ' + (cx - amp * 2.2) + ' 230, ' + cx + ' 300 S ' + (cx + amp * 1.6) + ' 450, ' + cx + ' 500';
    const guide = el('path', { d, fill: 'none', stroke: 'none' }, svg);
    const L = guide.getTotalLength(), vs = [], nd = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), p = guide.getPointAtLength(t * L), p2 = guide.getPointAtLength(Math.min(L, t * L + 2)), p1 = guide.getPointAtLength(Math.max(0, t * L - 2));
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI - 90;
      const w = 30 + t * 30, h = 20 + t * 4;
      const g = el('g', { transform: 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')' }, svg);
      const r = el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, class: nodes ? 'v off' : 'v' }, g);
      vs.push({ g, r, p, ang });
    }
    if (nodes) nodes.forEach((idx, k) => {
      const v = vs[idx], n = el('g', { class: 'node', transform: 'translate(' + v.p.x.toFixed(1) + ' ' + v.p.y.toFixed(1) + ')' }, svg);
      el('circle', { r: 17 }, n); const t = el('text', {}, n); t.textContent = k + 1; nd.push(n);
    });
    return { vs, nd };
  }

  // hero: позвоночник дышит
  safe(() => {
    const svg = $('#heroSpine'); if (!svg) return;
    const S = spine(svg, 17, 240);
    if (reduce) return;
    let vis = true; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(svg);
    const loop = now => {
      if (vis) S.vs.forEach((v, i) => {
        const s = 1 + 0.07 * Math.sin(now / 900 - i * 0.45);
        v.r.setAttribute('transform', 'scale(' + s.toFixed(3) + ' ' + (1 + (s - 1) * 0.6).toFixed(3) + ')');
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  // сцена пути: скролл включает позвонки и карточки
  safe(() => {
    const sec = $('#path'), svg = $('#pathSpine'); if (!sec || !svg) return;
    const cards = $$('.pc', sec), NODES = [0, 4, 8, 12, 16, 20];
    if (reduce) { sec.classList.add('static'); return; }
    const S = spine(svg, 21, 200, NODES), prog = $('#pathBar');
    let cur = -1;
    const upd = () => {
      const r = sec.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
      const idx = Math.min(5, Math.floor(p * 6));
      prog.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      if (idx === cur) return; cur = idx;
      cards.forEach((c, i) => c.classList.toggle('on', i === idx));
      S.vs.forEach((v, i) => v.r.classList.toggle('off', i > NODES[idx]));
      S.nd.forEach((n, i) => n.classList.toggle('on', i <= idx));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });

  // форма
  const form = $('#leadForm');
  // Keep the draft in the page. Only the visitor can copy it into a chat.
  function clearContactDraft() {
    const draft = form.querySelector('[data-contact-draft]');
    if (draft) {
      draft.remove();
      form.querySelector('[role="status"]').textContent = '';
    }
  }

  function showContactDraft(feedback, text, destination) {
    clearContactDraft();
    feedback.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Можно написать в Telegram.';
    const add = (tag, content, parent) => {
      const node = document.createElement(tag);
      node.textContent = content;
      parent.append(node);
      return node;
    };
    const panel = document.createElement('div');
    panel.dataset.contactDraft = '';
    panel.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr);gap:10px;min-width:0;max-width:100%;font-size:16px;line-height:1.45;overflow-wrap:anywhere';
    const caption = add('label', 'Сообщение для Павла', panel);
    caption.htmlFor = 'contactDraftText';
    const editor = add('textarea', '', panel);
    editor.id = caption.htmlFor;
    editor.rows = 5;
    editor.autocomplete = 'off';
    editor.style.cssText = 'display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;resize:vertical;font:inherit;line-height:1.45;min-height:8em;text-transform:none';
    editor.value = text;
    const actions = add('div', '', panel);
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center';
    const copy = add('button', 'Скопировать текст', actions);
    copy.type = 'button';
    copy.style.cssText = 'font:inherit;font-weight:600;background:transparent;color:inherit;border:1px solid currentColor;border-radius:8px;min-height:44px;min-width:0;max-width:100%;padding:8px 14px;cursor:pointer;white-space:normal';
    const chat = (address, title) => {
      const link = add('a', title, actions);
      link.href = address;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;max-width:100%;color:inherit;text-decoration:underline;text-underline-offset:3px;white-space:normal';
    };
    chat(destination, 'Открыть Telegram');
    const hint = add('span', '', panel);
    hint.setAttribute('role', 'status');
    const beforeCopy = 'Проверьте текст, скопируйте его и вставьте в чат. Сообщение отправляете вы.';
    hint.textContent = beforeCopy;
    editor.addEventListener('input', () => { hint.textContent = beforeCopy; });
    copy.addEventListener('click', async () => {
      const current = editor.value.trim();
      if (!current) {
        hint.textContent = 'Введите сообщение для копирования.';
        editor.focus();
        return;
      }
      try {
        await navigator.clipboard.writeText(current);
        if (editor.value.trim() === current) hint.textContent = 'Текст скопирован. Откройте Telegram и вставьте его в чат.';
      } catch {
        editor.focus();
        editor.select();
        hint.textContent = 'Текст выделен. Выберите «Копировать» и вставьте его в чат.';
      }
    });
    feedback.after(panel);
  }

  if (form) {
    form.addEventListener('reset', clearContactDraft);
    form.addEventListener('input', e => {
      if (!e.target.closest('[data-contact-draft]')) clearContactDraft();
    });
  }


  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    clearContactDraft();
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('msg');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
        contactField.focus();
        return;
      }
    }
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    const chatDraft = ['Павел, здравствуйте! Хочу записаться на знакомство.', payload.place].concat(payload.comment).filter(Boolean).join('\n');
    payload.phone = payload.contact;
    payload.comment = 'Запись на знакомство. Где находится: ' + payload.place + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      tagChecklistLead(payload);
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const receipt = await r.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
      msg.textContent = 'Заявка отправлена. Скоро свяжемся.'; form.reset();
    } catch (err) {
      showContactDraft(msg, chatDraft, TG_LINK);
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
