/* Yeltis chat assistant widget */
(function () {
  var API = '/api/chat';
  var QUIZ = 'contact.html#quiz';
  var STORE = 'yeltisChat';
  var GREETING = "Hi, I'm the Yeltis assistant. I can answer questions about websites, Google reviews, ads and pricing. What kind of home service business do you run?";
  var CHIPS = ['How can you get me more jobs?', 'What do you do?', 'Get my free review'];
  var NUDGE = 'Have a question, or want to see how we can bring you more booked jobs? Ask me.';
  var NUDGE_DELAY = (window.__ycDelay || 20000);

  var state = { messages: [], open: false };
  try { var saved = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (saved && Array.isArray(saved.messages)) state = saved; } catch (e) {}
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  var ico = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.8 7L4 20.5l1.5-5A8 8 0 1 1 21 12z"/></svg>';
  var x = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  var root = document.createElement('div');
  root.className = 'yc';
  root.innerHTML =
    '<div class="yc-nudge" hidden><button class="yc-nudge-text" type="button"></button><button class="yc-nudge-x" type="button" aria-label="Dismiss">' + x + '</button></div>' +
    '<button class="yc-fab" type="button" aria-label="Chat with Yeltis" aria-expanded="false">' + ico + '</button>' +
    '<section class="yc-panel" role="dialog" aria-label="Yeltis assistant" hidden>' +
      '<header class="yc-head"><div><strong>Yeltis assistant</strong><span>Usually answers in seconds</span></div>' +
      '<button class="yc-close" type="button" aria-label="Close chat">' + x + '</button></header>' +
      '<div class="yc-log" data-clarity-mask="true" aria-live="polite"></div>' +
      '<div class="yc-chips"></div>' +
      '<form class="yc-form"><label class="sr-only" for="yc-in">Your message</label>' +
      '<input id="yc-in" type="text" maxlength="600" autocomplete="off" placeholder="Type your question">' +
      '<button type="submit" class="yc-send" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
      '<p class="yc-note">AI assistant. Answers can be imperfect. <a href="privacy.html">Privacy</a></p>' +
    '</section>';
  document.body.appendChild(root);

  var fab = root.querySelector('.yc-fab'), panel = root.querySelector('.yc-panel'),
      log = root.querySelector('.yc-log'), chips = root.querySelector('.yc-chips'),
      form = root.querySelector('.yc-form'), input = root.querySelector('#yc-in'),
      send = root.querySelector('.yc-send');
  var busy = false;

  function quizEl() { return document.getElementById('heroQuiz') || document.getElementById('quiz'); }
  function onContact() { return !!quizEl(); }

  function goQuiz() {
    if (window.fbq) fbq('trackCustom', 'ChatQuizClick');
    if (onContact()) {
      setOpen(false);
      quizEl().scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      state.open = false; save();
      location.href = QUIZ;
    }
  }

  var PLANS = {
    hometown: ['Hometown', '$197/mo', 'https://buy.stripe.com/aFaeVdh1s0Zc6SE2p7ebu0e', 197],
    market: ['Market', '$497/mo', 'https://buy.stripe.com/dRm4gz9z0fU62Co3tbebu0f', 497],
    market_ads: ['Market plus Ads', '$997/mo', 'https://buy.stripe.com/14AaEX7qSeQ2el67Jrebu0g', 997],
    chat_bot: ['Conversion Bot', '$97/mo', 'https://buy.stripe.com/3cI00j26y37k1ykbZHebu0h', 97],
    voice_agent: ['AI Voice Agent', '$197/mo', 'https://buy.stripe.com/dRmcN5fXo23g6SE5Bjebu0i', 197]
  };
  var TOKEN = /\[\[(QUIZ|PACKAGES|SIGNUP|BUY:([a-z_]+))\]\]/g;

  function checkout(e, plan) {
    e.preventDefault();
    if (window.twq) twq('event', 'tw-rngjt-rngt9', { value: plan[3], currency: 'USD' });
    if (window.fbq) fbq('track', 'InitiateCheckout', { value: plan[3], currency: 'USD' });
    setTimeout(function () { location.href = plan[2]; }, 300);
  }

  function bubble(role, text) {
    var wrap = document.createElement('div');
    wrap.className = 'yc-msg yc-' + role;
    var tokens = [], m;
    if (role === 'assistant') { TOKEN.lastIndex = 0; while ((m = TOKEN.exec(text))) tokens.push(m[2] ? 'BUY:' + m[2] : (m[1] === 'PACKAGES' ? 'SIGNUP' : m[1])); }
    var clean = text.replace(TOKEN, '').trim();
    if (clean) { var p = document.createElement('p'); p.textContent = clean; wrap.appendChild(p); }
    var seen = {}, row = document.createElement('div'); row.className = 'yc-ctas';
    tokens.forEach(function (t) {
      if (seen[t]) return; seen[t] = 1;
      var el;
      if (t === 'QUIZ') {
        el = document.createElement('button'); el.type = 'button'; el.textContent = 'Start my free review';
        el.addEventListener('click', goQuiz);
      } else if (t === 'SIGNUP') {
        el = document.createElement('a'); el.href = 'packages.html#packages'; el.textContent = 'See plans and sign up';
      } else {
        var plan = PLANS[t.slice(4)]; if (!plan) return;
        el = document.createElement('a'); el.href = plan[2]; el.textContent = 'Sign up for ' + plan[0] + ', ' + plan[1];
        el.addEventListener('click', function (e) { checkout(e, plan); });
      }
      el.className = 'yc-cta' + (t === 'QUIZ' && tokens.length > 1 ? ' yc-cta-line' : '');
      row.appendChild(el);
    });
    if (row.children.length) wrap.appendChild(row);
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return wrap;
  }

  function render() {
    log.innerHTML = '';
    bubble('assistant', GREETING);
    state.messages.forEach(function (m) { bubble(m.role, m.content); });
    chips.innerHTML = '';
    if (!state.messages.length) {
      CHIPS.forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = c;
        b.addEventListener('click', function () { c === CHIPS[2] ? goQuiz() : ask(c); });
        chips.appendChild(b);
      });
    }
  }

  function setOpen(open) {
    state.open = open; save();
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    root.classList.toggle('is-open', open);
    if (open) { log.scrollTop = log.scrollHeight; setTimeout(function () { input.focus(); }, 50); }
  }

  function ask(text) {
    text = (text || '').trim().slice(0, 600);
    if (!text || busy) return;
    if (state.messages.filter(function (m) { return m.role === 'user'; }).length >= 12) {
      bubble('assistant', "That's all the questions I can take in one chat. The quickest next step is the free review, and Ken will answer the rest personally. [[QUIZ]]");
      return;
    }
    busy = true; send.disabled = true; chips.innerHTML = '';
    state.messages.push({ role: 'user', content: text }); save();
    bubble('user', text);
    var typing = bubble('assistant', '');
    typing.classList.add('yc-typing'); typing.innerHTML = '<span></span><span></span><span></span>';
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: state.messages }) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        typing.remove();
        if (res.ok && res.d.reply) {
          state.messages.push({ role: 'assistant', content: res.d.reply }); save();
          bubble('assistant', res.d.reply);
        } else {
          bubble('assistant', (res.d && res.d.error ? res.d.error + ' ' : '') + 'You can still get your free review here. [[QUIZ]]');
        }
      })
      .catch(function () {
        typing.remove();
        bubble('assistant', 'I lost the connection for a moment. You can still get your free review here. [[QUIZ]]');
      })
      .then(function () { busy = false; send.disabled = false; input.focus(); });
  }

  fab.addEventListener('click', function () { setOpen(!state.open); });
  root.querySelector('.yc-close').addEventListener('click', function () { setOpen(false); fab.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.open) { setOpen(false); fab.focus(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); });

  var nudge = root.querySelector('.yc-nudge');
  nudge.querySelector('.yc-nudge-text').textContent = NUDGE;
  function hideNudge() { nudge.hidden = true; }
  nudge.querySelector('.yc-nudge-text').addEventListener('click', function () { hideNudge(); setOpen(true); });
  nudge.querySelector('.yc-nudge-x').addEventListener('click', hideNudge);
  fab.addEventListener('click', hideNudge);
  var nudged = false; try { nudged = sessionStorage.getItem('yeltisNudge') === '1'; } catch (e) {}
  if (!nudged && !document.getElementById('quiz') && !state.messages.length) {
    setTimeout(function () {
      if (state.open || state.messages.length) return;
      try { sessionStorage.setItem('yeltisNudge', '1'); } catch (e) {}
      nudge.hidden = false;
    }, NUDGE_DELAY);
  }

  render();
  if (state.open) setOpen(true);
})();
