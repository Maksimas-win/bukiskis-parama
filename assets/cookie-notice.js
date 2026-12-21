/* Only the acknowledgement is stored locally. This never enables external services. */
(function () {
  'use strict';
  const notice = document.getElementById('cookie-notice');
  if (!notice) return;
  const confirm = notice.querySelector('[data-cookie-confirm]');
  const reopen = document.querySelectorAll('[data-cookie-open]');
  const header = document.querySelector('header.top');
  const key = 'bukiskis-parama:privacy-notice:v1';
  let trigger;
  // On first entry keep the entire guide usable. The footer still opens the full notice.
  function showInline() {
    const title = notice.querySelector('h2');
    const body = notice.querySelector('p');
    const actions = confirm.parentElement;
    const privacy = actions.querySelector('a');
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    const short = document.createElement('span');
    short.textContent = reopen[0].textContent;
    short.setAttribute('aria-hidden', 'true');
    summary.setAttribute('aria-label', title.textContent);
    summary.append(title, short);
    details.append(summary, body, privacy);
    notice.classList.add('is-inline');
    notice.replaceChildren(details, confirm);
    const anchor = document.createComment('privacy notice');
    notice.before(anchor);
    header.before(notice);
    notice.hidden = false;
    trigger = header.querySelector('.mark');
    return () => {
      notice.classList.remove('is-inline');
      actions.prepend(confirm);
      actions.append(privacy);
      notice.replaceChildren(title, body, actions);
      anchor.replaceWith(notice);
    };
  }
  let restore;
  function show() {
    restore?.();
    restore = null;
    notice.hidden = false;
    document.body.classList.add('cookie-notice-visible');
  }
  function hide() {
    notice.hidden = true;
    document.body.classList.remove('cookie-notice-visible');
  }
  let acknowledged = false;
  try { acknowledged = window.localStorage.getItem(key) === 'acknowledged'; } catch (_) {}
  if (!acknowledged) {
    if (header && reopen.length) restore = showInline();
    else show();
  }
  confirm.addEventListener('click', () => {
    try { window.localStorage.setItem(key, 'acknowledged'); } catch (_) {}
    hide();
    restore?.();
    restore = null;
    trigger?.focus({preventScroll: true});
  });
  notice.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || restore || notice.hidden || !trigger) return;
    hide();
    trigger.focus({preventScroll: true});
  });
  reopen.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      trigger = button;
      show();
      confirm.focus({preventScroll: true});
    });
  });
})();
