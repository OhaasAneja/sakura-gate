// Kasauli Calling (public/index.html + kasauli/): hero scroll (day to night), reveals, the photo rail, credits, and the
// registration form. The form posts multipart to /api/kasauli/register (self-contained backend, no SQL; admin at /admin).
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  /* hero: --p = progress through the hero, --n = night (0 day → 1 night) */
  const hero = $('.hero'), nav = $('#nav');
  if (hero && nav) {
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let ticking = false;
    function frame() {
      ticking = false;
      const r = hero.getBoundingClientRect(), run = Math.max(1, r.height - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      if (!reduce) { hero.style.setProperty('--p', p.toFixed(4)); hero.style.setProperty('--n', smooth(0.28, 0.78, p).toFixed(4)); }
      nav.classList.toggle('solid', r.bottom < 90);
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();
  } else if (nav) {
    const onScroll = () => nav.classList.toggle('solid', (window.scrollY || 0) > 40);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* reveal on scroll (content is visible without JS; see .js .reveal in the CSS) */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('in'));

  /* photo rail buttons */
  const rail = $('#rail');
  if (rail) document.querySelectorAll('[data-rail]').forEach(b => b.addEventListener('click', () =>
    rail.scrollBy({ left: Number(b.dataset.rail) * rail.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })));

  /* photo credits */
  const creditsEl = $('#credits');
  if (creditsEl) fetch('kasauli/credits.json').then(r => r.ok ? r.json() : null).then(c => {
    if (!c) return;
    const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    creditsEl.innerHTML = Object.values(c).map(x => `<li><a href="${esc(x.source)}" target="_blank" rel="noopener">${esc(x.title.replace(/\.(jpe?g|png)$/i, ''))}</a> by ${esc(x.author)}, ${x.licenseUrl ? `<a href="${esc(x.licenseUrl)}" target="_blank" rel="noopener">${esc(x.license)}</a>` : esc(x.license)}${x.note ? ` (${esc(x.note)})` : ''}</li>`).join('');
  }).catch(() => {});

  /* registration form: same rules as the original form */
  const form = $('#kform');
  if (form) {
    const age = $('#k-age'), ageErr = $('#k-age-err'), status = $('#k-status'), submit = $('#k-submit');
    const MAX_FILE = 3 * 1024 * 1024;    // per file (matches the server)
    const MAX_TOTAL = 4.2 * 1024 * 1024; // all three together: Vercel caps a request at 4.5 MB
    const PHOTO_TARGET = 1024 * 1024;    // photos are compressed to ~1 MB to leave room for the PDFs
    const cat = () => (form.querySelector('input[name=ageCategory]:checked') || {}).value || '';
    const genderVal = () => (form.querySelector('input[name=gender]:checked') || {}).value || '';
  function ageProblem() {
    const c = cat(), v = age.value.trim();
    if (!c) return 'Choose Above 18 or Below 18.';
    if (!v) return 'Enter your age.';
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > 120) return 'Enter your age in years.';
    if (c === 'below18' && n >= 18) return 'Age must be below 18';
    if (c === 'above18' && n < 18) return 'Age must be 18 or above';
    return '';
  }
  function showAge(force) {
    const msg = ageProblem(), live = force || (cat() && age.value.trim());
    ageErr.textContent = live && msg && !/^(Choose|Enter your age\.)/.test(msg) || force ? msg : '';
    age.setAttribute('aria-invalid', ageErr.textContent ? 'true' : 'false');
  }
  form.querySelectorAll('input[name=ageCategory]').forEach(r => r.addEventListener('change', () => {
    age.disabled = false; age.min = cat() === 'below18' ? '1' : '18'; age.max = cat() === 'below18' ? '17' : '120';
    age.placeholder = 'Enter your age'; showAge(false);
  }));
  age.addEventListener('input', () => showAge(false));
  form.querySelectorAll('.file input').forEach(inp => inp.addEventListener('change', () => {
    const name = inp.parentElement.querySelector('.file-name'), f = inp.files && inp.files[0];
    name.textContent = f ? f.name : name.dataset.empty;
  }));

  // Downscale/compress an image File in the browser so the whole submit stays under the size cap.
  async function compressImage(file, maxDim, maxBytes) {
    if (!file || !/^image\//.test(file.type) || /gif/.test(file.type)) return file;   // leave GIF/PDF alone
    try {
      const bitmap = await createImageBitmap(file);
      let { width, height } = bitmap;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      width = Math.round(width * scale); height = Math.round(height * scale);
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height);
      for (const q of [0.82, 0.7, 0.6, 0.5, 0.4]) {
        const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', q));
        if (blob && blob.size <= maxBytes) return new File([blob], (file.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
      }
      const last = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.4));
      return last ? new File([last], 'photo.jpg', { type: 'image/jpeg' }) : file;
    } catch (e) { return file; }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = 'status'; status.textContent = '';
    form.querySelectorAll('[aria-invalid=true]').forEach(x => x.setAttribute('aria-invalid', 'false'));
    const need = [['#k-name', 'Write your name.'], ['#k-mobile', 'Write your mobile number.'], ['#k-email', 'Write a valid email ID.'],
      ['#k-aadhar', 'Upload your Aadhar card.'], ['#k-consent', 'Upload the signed consent letter.'], ['#k-utr', 'Enter the UTR / UPI reference number.'], ['#k-paymentproof', 'Upload a payment proof screenshot.']];
    let problem = ageProblem() ? ['#k-age', ageProblem()] : null;
    if (!problem && !genderVal()) problem = ['#k-gender-male', 'Choose Male or Female.'];
    for (const [sel, msg] of need) { if (problem) break; const el = $(sel); if (!el.checkValidity() || !String(el.value).trim()) problem = [sel, msg]; }
    if (problem) {
      const el = $(problem[0]); if (el) el.setAttribute('aria-invalid', 'true');
      if (problem[0] === '#k-age') showAge(true);
      status.className = 'status bad'; status.textContent = problem[1];
      (problem[0] === '#k-age' && age.disabled ? $('#k-above') : el || submit).focus(); return;
    }

    submit.disabled = true; const label = submit.innerHTML; submit.textContent = 'Preparing…';
    try {
      // Compress the Aadhaar (if image) and the payment screenshot; keep PDFs as-is.
      let aadhar = $('#k-aadhar').files[0];
      const consent = $('#k-consent').files[0];
      let payment = $('#k-paymentproof').files[0];
      if (aadhar && /^image\//.test(aadhar.type)) aadhar = await compressImage(aadhar, 1800, PHOTO_TARGET);
      if (payment) payment = await compressImage(payment, 1600, PHOTO_TARGET);

      const fail = (sel, msg) => { if (sel) $(sel).setAttribute('aria-invalid', 'true'); status.className = 'status bad'; status.textContent = msg; submit.disabled = false; submit.innerHTML = label; };
      for (const [f, sel, nm] of [[aadhar, '#k-aadhar', 'Aadhaar card'], [consent, '#k-consent', 'Consent letter'], [payment, '#k-paymentproof', 'Payment proof']]) {
        if (f && f.size > MAX_FILE) return fail(sel, nm + ' is over 3 MB. Upload a smaller file (compress the PDF).');
      }
      const total = (aadhar ? aadhar.size : 0) + (consent ? consent.size : 0) + (payment ? payment.size : 0);
      if (total > MAX_TOTAL) return fail(null, 'Your files are too large together. Keep all three uploads under 4 MB in total (compress the PDFs).');

      const fd = new FormData();
      fd.append('name', $('#k-name').value); fd.append('ageCategory', cat()); fd.append('age', age.value);
      fd.append('gender', genderVal());
      fd.append('mobile', $('#k-mobile').value); fd.append('email', $('#k-email').value); fd.append('utr', $('#k-utr').value);
      fd.append('aadhar', aadhar); fd.append('consent', consent); fd.append('paymentProof', payment);
      submit.textContent = 'Submitting…';
      const r = await fetch('/api/kasauli/register', { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) { status.className = 'status bad'; status.textContent = (typeof j.error === 'string' ? j.error : j.error && j.error.message) || 'Submission failed'; }
      else {
        status.className = 'status ok'; status.textContent = 'Thank you! Your registration has been submitted.';
        form.reset(); age.disabled = true; age.placeholder = 'Select an option above first';
        form.querySelectorAll('.file-name').forEach(n => { n.textContent = n.dataset.empty; });
      }
    } catch (err) { status.className = 'status bad'; status.textContent = 'Network error. Please try again.'; }
    submit.disabled = false; submit.innerHTML = label;
  });
  }
})();
