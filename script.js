'use strict';
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() { navigation.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'باز کردن فهرست'); }
toggle?.addEventListener('click', () => { const expanded = toggle.getAttribute('aria-expanded') !== 'true'; navigation.classList.toggle('open', expanded); toggle.setAttribute('aria-expanded', String(expanded)); toggle.setAttribute('aria-label', expanded ? 'بستن فهرست' : 'باز کردن فهرست'); });
navigation?.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && navigation?.classList.contains('open')) { closeMenu(); toggle.focus(); } });
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }); }, { threshold: 0.08 });
  document.documentElement.classList.add('js-motion');
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
document.querySelector('[data-install]')?.addEventListener('click', e => { const guide = document.querySelector('#install-guide'); guide.hidden = !guide.hidden; e.currentTarget.setAttribute('aria-expanded', String(!guide.hidden)); });
const feedbackForm = document.querySelector('#feedback-form');
if (feedbackForm) {
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    const host = location.hostname === '[::1]' ? '127.0.0.1' : location.hostname;
    feedbackForm.action = `http://${host}:4000/api/v1/feedback`;
  }
  feedbackForm.querySelector('button[type=submit]').disabled = false;
}
feedbackForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = form.querySelector('#form-status');
  const button = form.querySelector('button[type=submit]');
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = 'در حال ارسال…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (response.status === 429) {
      status.textContent = 'تعداد پیام‌ها زیاد است. یک دقیقه دیگر دوباره تلاش کنید.';
    } else if (response.status === 400) {
      status.textContent = 'نام و ایمیل را بررسی کنید و حداقل ۱۰ کاراکتر پیام بنویسید.';
    } else if (response.status === 201 && (await response.json()).data?.received === true) {
      status.textContent = 'ممنون که برایمان نوشتید. پیام شما ثبت شد.';
      form.reset();
    } else throw new Error();
  } catch {
    status.textContent = 'ثبت پیام تأیید نشد. لطفاً دوباره تلاش کنید.';
  } finally {
    button.disabled = false;
  }
});
