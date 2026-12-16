{
  /* lead quiz (contact page) */
  const quiz = document.getElementById('quiz');
  if (quiz) {
    const ENDPOINT = 'https://formspree.io/f/xqpzlzqp';
    const CAL = 'https://cal.com/ken-hamilton-oyie6x/30min';
    const steps = Array.from(quiz.querySelectorAll('.q'));
    const fill = quiz.querySelector('.bar i');
    const back = document.getElementById('qBack');
    const next = document.getElementById('qNext');
    const err = document.getElementById('qErr');
    let i = 0;

    /* preselect a service if the page link asked for one, e.g. contact.html#websites */
    const want = location.hash.replace('#', '');
    if (want) {
      const box = quiz.querySelector('input[name="help"][value="' + want + '"]');
      if (box) box.checked = true;
    }

    const show = n => {
      steps.forEach((s, k) => s.classList.toggle('on', k === n));
      fill.style.width = ((n + 1) / steps.length * 100) + '%';
      back.hidden = n === 0;
      next.textContent = n === steps.length - 1 ? 'Send it' : 'Next';
      err.textContent = '';
      const first = steps[n].querySelector('input,textarea');
      if (first && n > 0) first.focus({ preventScroll: true });
    };

    const valid = n => {
      const s = steps[n];
      const groups = new Set(Array.from(s.querySelectorAll('input[type=radio],input[type=checkbox]')).map(x => x.name));
      for (const g of groups) {
        if (!s.querySelector('input[name="' + g + '"]:checked')) { err.textContent = 'Pick at least one to keep going.'; return false; }
      }
      for (const f of s.querySelectorAll('input[required],textarea[required]')) {
        if (!f.checkValidity()) { f.reportValidity(); return false; }
      }
      return true;
    };

    const collect = () => {
      const d = {};
      new FormData(quiz).forEach((v, k) => { d[k] = d[k] ? d[k] + ', ' + v : v; });
      return d;
    };

    back.addEventListener('click', () => { if (i > 0) show(--i); });
    next.addEventListener('click', () => {
      if (!valid(i)) return;
      if (i < steps.length - 1) { show(++i); return; }
      const d = collect();
      if (d._gotcha) return;
      d._subject = 'Home services lead: ' + (d.business || d.name || 'new');
      next.disabled = true; next.textContent = 'Sending...';
      fetch(ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
        .then(r => { if (!r.ok) throw new Error();
          try { if (window.fbq) fbq('track', 'Lead'); } catch (e) {} /* Meta Pixel: form really went through */
          if (window.twq) twq('event', 'tw-rngjt-rngt4', {}); /* X: Free Review Request */
          quiz.innerHTML = '<div class="done" data-clarity-mask="true"><h3>Got it, ' + String(d.name || '').split(' ')[0].replace(/[<>&"]/g, '') + '.</h3>' +
            '<p>I will look at your site and your Google profile before we talk. Grab a time below and we can go through what I find.</p>' +
            '<a class="btn btn-blue" href="' + CAL + '">Pick a time for a call</a></div>';
        })
        .catch(() => {
          next.disabled = false; next.textContent = 'Send it';
          err.innerHTML = 'That did not go through. You can still <a href="' + CAL + '">book a call directly</a>.';
        });
    });
    show(0);
  }
}

{
  /* sample report: click a page to see it full size */
  const pages = Array.from(document.querySelectorAll('[data-zoom]'));
  if (pages.length) {
    const d = document.createElement('dialog');
    d.className = 'zoom';
    d.innerHTML = '<img alt=""><button type="button" class="x" aria-label="Close">&times;</button>' +
      '<div class="znav"><button type="button" class="zp" aria-label="Previous page">&lsaquo;</button><span></span>' +
      '<button type="button" class="zn" aria-label="Next page">&rsaquo;</button></div>';
    document.body.appendChild(d);
    const img = d.querySelector('img');
    const label = d.querySelector('.znav span');
    let cur = 0;
    const open = (k) => {
      cur = (k + pages.length) % pages.length;
      const b = pages[cur];
      img.src = b.dataset.zoom;
      img.alt = b.querySelector('img').alt;
      label.textContent = 'Page ' + (cur + 1) + ' of ' + pages.length;
      if (!d.open) d.showModal();
    };
    pages.forEach((b, k) => b.addEventListener('click', () => open(k)));
    d.querySelector('.x').addEventListener('click', () => d.close());
    d.querySelector('.zp').addEventListener('click', () => open(cur - 1));
    d.querySelector('.zn').addEventListener('click', () => open(cur + 1));
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') open(cur + 1);
      if (e.key === 'ArrowLeft') open(cur - 1);
    });
  }
}

{
  /* X and Meta conversion: someone clicked a Stripe checkout button */
  document.querySelectorAll('a[href^="https://buy.stripe.com/"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (!window.twq && !window.fbq) return;
      if (window.twq) twq('event', 'tw-rngjt-rngt9', {});
      try { if (window.fbq) fbq('track', 'InitiateCheckout'); } catch (err) {}
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      setTimeout(() => { location.href = a.href; }, 300);
    });
  });
}
