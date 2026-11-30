// Экспорт и импорт сохранения в файл: игра + достижения + настройки
import { store, SAVE, META } from '../core/state';
import { modal, closeModal, toast } from '../ui/modal';
import { screenMenu } from '../ui/screens';

export function exportSave() {
  const data = { game: 'ideal-girl', v: 1, at: new Date().toISOString(), save: store.getItem(SAVE), meta: store.getItem(META) };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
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
      if (d?.game !== 'ideal-girl' || (!d.save && !d.meta)) return toast('❌ Это не сохранение «Идеальной девушки»');
      let info = '';
      try { const s = JSON.parse(d.save); if (s?.girl) info = `${s.girl.name}, день ${s.day}`; } catch { /* без игры — только достижения */ }
      (window as any).__import = d;
      modal(`<h3>📂 Загрузить сохранение?</h3><p>Файл от ${new Date(d.at).toLocaleString('ru')}${info ? ` · ${info}` : ''}.</p>
        <p>Текущая игра и достижения будут <b>заменены</b>.</p>
        <div class="row"><button class="btn" onclick="applyImport()">Загрузить</button><button class="btn ghost" onclick="closeModal()">Отмена</button></div>`);
    });
  };
  inp.click();
}

export function applyImport() {
  const d = (window as any).__import; if (!d) return;
  if (d.save) store.setItem(SAVE, d.save); else store.removeItem(SAVE);
  if (d.meta) store.setItem(META, d.meta);
  delete (window as any).__import;
  closeModal(); screenMenu(); toast('✅ Сохранение загружено');
}
