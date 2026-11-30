// Перенос сохранения: файлом или текстовым кодом (удобно переслать себе в мессенджер с ПК на телефон)
import { store, SAVE, META } from '../core/state';
import { modal, closeModal, toast } from '../ui/modal';
import { screenMenu } from '../ui/screens';

type Pack = { game: 'ideal-girl'; v: 1; at: string; save: string | null; meta: string | null };
const pack = (): Pack => ({ game: 'ideal-girl', v: 1, at: new Date().toISOString(), save: store.getItem(SAVE), meta: store.getItem(META) });

/* ---------- файл ---------- */
export function exportSave() {
  const blob = new Blob([JSON.stringify(pack(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `ideal-girl-save-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('💾 Сохранение скачано');
}

export function importSave() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = () => {
    const f = inp.files?.[0]; if (!f) return;
    f.text().then(txt => {
      let d: any;
      try { d = JSON.parse(txt); } catch { return toast('❌ Это не файл сохранения'); }
      askImport(d, 'Файл');
    });
  };
  inp.click();
}

/* ---------- код ----------
   JSON → сжатие deflate → по 14 бит в символ (иероглифы U+4E00…): втрое короче base64,
   чтобы код влез в одно сообщение Telegram (до 4096 символов). */
const BASE = 0x4E00, BITS = 14, MARK = '💘';

async function squeeze(txt: string, dir: 'in' | 'out') {
  const s = dir === 'in' ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw');
  const src = dir === 'in' ? new Blob([txt]).stream() : new Blob([fromChars(txt) as BlobPart]).stream();
  return new Uint8Array(await new Response(src.pipeThrough(s)).arrayBuffer());
}
function toChars(b: Uint8Array) {
  let out = '', acc = 0, bits = 0;
  for (const x of b) {
    acc = (acc << 8) | x; bits += 8;
    while (bits >= BITS) { bits -= BITS; out += String.fromCharCode(BASE + ((acc >> bits) & 0x3FFF)); }
    acc &= (1 << bits) - 1;
  }
  if (bits) out += String.fromCharCode(BASE + ((acc << (BITS - bits)) & 0x3FFF));
  return `${MARK}${b.length}:${out}`;
}
function fromChars(code: string) {
  const m = code.replace(/\s+/g, '').match(/^💘(\d+):(.+)$/u);
  if (!m) throw new Error('bad');
  const n = +m[1], out = new Uint8Array(n);
  let acc = 0, bits = 0, i = 0;
  for (const ch of m[2]) {
    const v = ch.charCodeAt(0) - BASE;
    if (v < 0 || v > 0x3FFF) throw new Error('bad');
    acc = (acc << BITS) | v; bits += BITS;
    while (bits >= 8 && i < n) { bits -= 8; out[i++] = (acc >> bits) & 0xFF; }
    acc &= (1 << bits) - 1;
  }
  if (i < n) throw new Error('short');
  return out;
}

/** Для кода выкидываем то, что не влияет на игру: журнал событий, старую переписку и старые страницы дневника */
function slim(p: Pack): Pack {
  if (!p.save) return p;
  try {
    const s = JSON.parse(p.save);
    s.log = [];
    s.phone?.chats?.forEach((c: any) => { c.msgs = c.msgs.slice(-15); });
    if (Array.isArray(s.diary)) s.diary = s.diary.slice(-20);
    return { ...p, save: JSON.stringify(s) };
  } catch { return p; }
}

export async function makeCode() {
  return toChars(await squeeze(JSON.stringify(slim(pack())), 'in'));
}

/** Показать код и сразу попробовать скопировать его */
export async function exportCode() {
  if (!store.getItem(SAVE) && !store.getItem(META)) {
    return modal(`<h3>📋 Нечего переносить</h3>
      <p>На этом устройстве (в этом браузере) ещё нет игры. Код нужно копировать там, где ты уже играл.</p>
      <p><small>Каждый браузер и каждый адрес игры хранят прогресс отдельно: игра на сайте и игра на компьютере через localhost — это два разных сохранения.</small></p>
      <button class="btn ghost big" onclick="closeModal()">Понятно</button>`);
  }
  const code = await makeCode();
  let copied = false;
  try { await navigator.clipboard.writeText(code); copied = true; } catch { /* покажем для ручного копирования */ }
  modal(`<h3>📋 Код сохранения</h3>
    <p>${copied ? '✅ Код уже скопирован.' : 'Выдели код и скопируй его.'} Отправь его себе — например, в «Избранное» в мессенджере — и на другом устройстве вставь: <b>Настройки → Ввести код</b>.</p>
    <textarea class="code" readonly onclick="this.select()">${code}</textarea>
    <p><small>Код похож на иероглифы — так и задумано: он втрое короче обычного. ${code.length} символов.
      Переносятся игра, достижения и настройки; из переписки — последние 15 сообщений, из дневника — последние 20 страниц.</small></p>
    <div class="row"><button class="btn" onclick="copyCode()">📋 Скопировать ещё раз</button><button class="btn ghost" onclick="closeModal()">Готово</button></div>`);
}
export function copyCode() {
  const t = document.querySelector<HTMLTextAreaElement>('textarea.code'); if (!t) return;
  t.focus(); t.select(); t.setSelectionRange(0, t.value.length);   // iPhone выделяет только так
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* старый способ недоступен */ }
  if (ok) return toast('📋 Код скопирован');
  if (!navigator.clipboard) return toast('Выдели код и скопируй вручную');
  navigator.clipboard.writeText(t.value).then(() => toast('📋 Код скопирован'), () => toast('Выдели код и скопируй вручную'));
}

export function importCode() {
  modal(`<h3>⌨️ Ввести код сохранения</h3>
    <p>Вставь код, который скопировал на другом устройстве.</p>
    <textarea class="code" id="codeIn" placeholder="💘1234:…"></textarea>
    <div class="row"><button class="btn" onclick="readCode()">Проверить код</button><button class="btn ghost" onclick="closeModal()">Отмена</button></div>`);
  setTimeout(() => document.getElementById('codeIn')?.focus(), 50);
}
export async function readCode() {
  const t = (document.getElementById('codeIn') as HTMLTextAreaElement)?.value || '';
  let d: any;
  try { d = JSON.parse(new TextDecoder().decode(await squeeze(t, 'out'))); }
  catch { return toast('❌ Код не подходит — скопируй его целиком'); }
  askImport(d, 'Код');
}

/* ---------- общее подтверждение ---------- */
function askImport(d: any, what: string) {
  if (d?.game !== 'ideal-girl') return toast('❌ Это не сохранение «Идеальной девушки»');
  if (!d.save && !d.meta) return toast('❌ В коде пусто: его скопировали там, где игры ещё не было');
  let info = '';
  try { const s = JSON.parse(d.save); if (s?.girl) info = `${s.girl.name}, день ${s.day}`; } catch { /* без игры — только достижения */ }
  (window as any).__import = d;
  modal(`<h3>📂 Загрузить сохранение?</h3><p>${what} от ${new Date(d.at).toLocaleString('ru')}${info ? ` · ${info}` : ''}.</p>
    <p>Текущая игра и достижения будут <b>заменены</b>.</p>
    <div class="row"><button class="btn" onclick="applyImport()">Загрузить</button><button class="btn ghost" onclick="closeModal()">Отмена</button></div>`);
}

export function applyImport() {
  const d = (window as any).__import; if (!d) return;
  if (d.save) store.setItem(SAVE, d.save); else store.removeItem(SAVE);
  if (d.meta) store.setItem(META, d.meta);
  delete (window as any).__import;
  closeModal(); screenMenu(); toast('✅ Сохранение загружено');
}
