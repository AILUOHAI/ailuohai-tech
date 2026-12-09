(function () {
  const form = document.querySelector('form[data-async-request]');
  if (!form || !window.fetch || !window.AbortController) return;

  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[role="status"]');
  const email = form.querySelector('[data-request-email]');
  const originalEmail = email.getAttribute('href');
  const endpoint = new URL(form.action);
  endpoint.pathname = '/ajax' + endpoint.pathname;
  let sending = false;

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (sending) return;

    sending = true;
    button.disabled = true;
    status.textContent = status.dataset.sending;
    email.hidden = true;
    const fields = new FormData(form);
    const controller = new AbortController();
    const timer = window.setTimeout(function () { controller.abort(); }, 10000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams(fields),
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Submission request failed');
      const result = await response.json();
      if (String(result.success) !== 'true') throw new Error('Submission not accepted');
      window.location.assign(fields.get('_next'));
    } catch (error) {
      status.textContent = controller.signal.aborted ? status.dataset.timeout : status.dataset.failed;
      const subject = String(fields.get('topic') || fields.get('_subject'));
      email.setAttribute('href', originalEmail + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(String(fields.get('message') || '')));
      email.hidden = false;
      button.disabled = false;
      sending = false;
    } finally {
      window.clearTimeout(timer);
    }
  });

  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    sending = false;
    button.disabled = false;
    status.textContent = '';
    email.hidden = true;
  });
})();
