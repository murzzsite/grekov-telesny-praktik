(() => {
  const tag = document.currentScript;
  const useMetrika = tag.hasAttribute('data-metrika');
  const useHit = tag.hasAttribute('data-hit');
  const key = "analytics-consent-v1:grekov-telesny-praktik";
  const privacy = new URL('privacy.html', tag.src).href;
  let choice;
  try { choice = localStorage.getItem(key); } catch (e) {}
  let loaded = false;

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    if (useMetrika && 0 > 0) {
      window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
      window.ym.l = Date.now();
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://mc.yandex.ru/metrika/tag.js';
      document.head.appendChild(script);
      window.ym(0, 'init', {});
    }
    if (useHit) {
      try {
        
        const endpoint = 'https://lead-relay.leestygpt.workers.dev/hit';
        const pathname = location.pathname.replace(/^\/grekov-telesny-praktik/, '') || '/';
        const payload = JSON.stringify({s:"grekov-telesny-praktik", p:pathname, r:document.referrer});
        if (navigator.sendBeacon) navigator.sendBeacon(endpoint, payload);
        else fetch(endpoint, {method:'POST', body:payload, keepalive:true, mode:'no-cors'});
      } catch (e) {}
    }
  }

  const style = document.createElement('style');
  style.textContent = ':root{--ac-color:#2f4a3f}#analytics-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483640;margin:auto;max-width:760px;padding:14px 16px;background:#fff;color:#17202a;border:1px solid #d5dadf;border-radius:12px;box-shadow:0 6px 26px #0002;font:15px/1.45 system-ui,sans-serif;box-sizing:border-box}#analytics-consent p{margin:0 0 10px}#analytics-consent a{color:inherit;text-decoration:underline}#analytics-consent button,#analytics-settings{font:600 14px/1.2 system-ui,sans-serif;padding:9px 13px;border:1px solid var(--ac-color);background:#fff;color:var(--ac-color);border-radius:8px;cursor:pointer;margin:4px}#analytics-consent button[data-choice=yes]{background:var(--ac-color);color:#fff}#analytics-settings{position:fixed;bottom:9px;left:9px;z-index:10000;font-size:12px;padding:6px 8px;box-shadow:0 2px 6px #0002}#analytics-consent[hidden],#analytics-settings[hidden]{display:none!important}@media(max-width:480px){#analytics-consent{padding:10px 12px}#analytics-consent button{margin:3px}}';
  document.head.appendChild(style);
  const panel = document.createElement('div');
  panel.id = 'analytics-consent';
  panel.setAttribute('role','region');
  panel.setAttribute('aria-label','Выбор использования cookie');
  const message = document.createElement('p');
  message.append('Мы используем необходимые cookie и локальное хранилище для работы сайта. По вашему выбору можем собирать статистику посещений. ');
  const link = document.createElement('a');
  link.href = privacy;
  link.textContent = 'Политика конфиденциальности';
  message.appendChild(link);
  panel.appendChild(message);
  const options = document.createElement('div');
  for (const [value, label] of [['yes','Принять'], ['no','Только необходимые']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.choice = value;
    button.textContent = label;
    options.appendChild(button);
  }
  panel.appendChild(options);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.id = 'analytics-settings';
  settings.textContent = 'Настройки cookie';
  document.body.appendChild(panel);
  document.body.appendChild(settings);
  function show() { panel.hidden = false; settings.hidden = true; }
  function hide() { panel.hidden = true; settings.hidden = false; }
  settings.onclick = show;
  panel.addEventListener('click', event => {
    const value = event.target.dataset.choice;
    if (!value) return;
    const previous = choice;
    choice = value;
    try { localStorage.setItem(key, value); } catch (e) {}
    hide();
    if (value === 'yes') loadAnalytics();
    else if (previous === 'yes' && loaded) location.reload();
  });
  if (choice === 'yes') { hide(); loadAnalytics(); }
  else if (choice === 'no') hide();
  else show();
  window.addEventListener('storage', event => {
    if (event.key === key && event.newValue !== choice) location.reload();
  });
})();
