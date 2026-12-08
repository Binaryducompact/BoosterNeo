(() => {
  'use strict';
  const menu = document.getElementById('mobile-menu');
  if (menu) {
    menu.addEventListener('click', event => {
      if (event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) menu.open = false;
    });
  }
  const form = document.getElementById('order-form');
  if (!form) return;
  const fields = form.querySelector('fieldset');
  const status = document.getElementById('order-status');
  const recipient = form.dataset.orderEmail;
  const seller = form.dataset.orderSeller;
  if (!fields || !status || !recipient || !seller) return;
  let revision = 0;
  const clearDraft = () => {
    revision++;
    status.hidden = true;
    status.replaceChildren();
  };
  form.addEventListener('input', clearDraft);
  form.addEventListener('reset', clearDraft);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const emailInput = form.elements.namedItem('email');
    emailInput.value = emailInput.value.trim();
    if (!form.reportValidity()) return;
    clearDraft();
    const currentRevision = revision;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim().replace(/[\r\n]+/g, ' ');
    const email = String(data.get('email') || '').trim();
    const subject = 'Заказ BoosterNeo';
    const body = [
      'Здравствуйте! Хочу приобрести PDF-чек-лист BoosterNeo «Порядок в Windows» за 299 ₽ разово.',
      '', ...(name ? [`Имя: ${name}`] : []), `Email для получения: ${email}`, '',
      'Прошу подтвердить стоимость, способ оплаты и конкретный срок отправки PDF до оплаты заказа.', '',
      'С условиями покупки и политикой конфиденциальности ознакомлен(а).',
      `Даю ${seller} согласие на обработку моего email, имени (если указано) и содержания обращения для ответа на заявку и согласования заказа согласно отдельному согласию на сайте, редакция от 08.12.2026. Срок — до завершения переписки, но не дольше 90 дней с последнего сообщения, либо до отзыва. Согласие не распространяется на рекламные рассылки.`
    ].join('\n');
    const heading = document.createElement('h4');
    heading.textContent = 'Письмо готово к отправке';
    heading.tabIndex = -1;
    const message = document.createElement('p');
    message.textContent = 'Заявка ещё не отправлена. Проверьте текст, откройте почту и нажмите «Отправить» в ней. Если почтовая программа не настроена, скопируйте письмо в свой почтовый сервис.';
    const address = document.createElement('p');
    address.className = 'draft-address';
    address.textContent = `Кому: ${recipient} · Тема: ${subject}`;
    const label = document.createElement('label');
    label.htmlFor = 'order-draft';
    label.textContent = 'Текст письма';
    const draft = document.createElement('textarea');
    draft.id = 'order-draft';
    draft.readOnly = true;
    draft.spellcheck = false;
    draft.value = body;
    const actions = document.createElement('div');
    actions.className = 'draft-actions';
    const open = document.createElement('a');
    open.className = 'button';
    open.textContent = 'Открыть почту';
    open.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'button outline';
    copy.textContent = 'Скопировать текст';
    const feedback = document.createElement('p');
    feedback.className = 'copy-feedback';
    feedback.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(body);
        if (revision === currentRevision) feedback.textContent = 'Текст скопирован. Вставьте его в письмо и укажите получателя и тему выше.';
      } catch {
        if (revision !== currentRevision) return;
        draft.focus();
        draft.select();
        feedback.textContent = 'Текст выделен. Нажмите Ctrl+C, ⌘C или выберите «Копировать» в меню выделения.';
      }
    });
    actions.append(open, copy);
    status.append(heading, message, address, label, draft, actions, feedback);
    status.hidden = false;
    heading.focus();
  });
  fields.disabled = false;
  const fallback = document.getElementById('form-fallback');
  if (fallback) fallback.hidden = true;
})();
