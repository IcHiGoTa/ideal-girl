const queue: (() => void)[] = [];

function removeModal() { document.getElementById('ov')?.remove(); }

export function modal(html: string) {
  removeModal();
  const d = document.createElement('div');
  d.className = 'ov'; d.id = 'ov';
  d.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(d);
}

/** Закрыть окно. Если что-то ждёт своей очереди (неожиданное событие) — показать его. */
export function closeModal() {
  removeModal();
  const next = queue.shift();
  if (next) setTimeout(next, 120);
}

/** Показать окно, когда игрок закроет текущее (или сразу, если окон нет) */
export function later(fn: () => void) {
  setTimeout(() => { if (document.getElementById('ov')) queue.push(fn); else fn(); }, 80);
}
export function clearQueue() { queue.length = 0; }

/** Всплывающее уведомление внизу экрана */
export function toast(html: string) {
  let box = document.getElementById('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = html;
  box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3700);
}
