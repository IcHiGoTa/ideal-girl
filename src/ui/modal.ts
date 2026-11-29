export function modal(html: string) {
  closeModal();
  const d = document.createElement('div');
  d.className = 'ov'; d.id = 'ov';
  d.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(d);
}
export function closeModal() { document.getElementById('ov')?.remove(); }
