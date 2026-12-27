import { icons } from './icons.ts';
import { $, icon, setButton } from './ui.ts';
export function initDocument() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('button[data-i]');
  const html =
    '<!doctype html>\n<html lang="de"><head>' +
    Array.from(document.head.childNodes)
      .filter((e) => e.nodeType === 8 || ['META', 'STYLE', 'TITLE', 'LINK'].includes(e.nodeName))
      .map((e) => (e.nodeType === 8 ? '<!--' + e.textContent + '-->' : (e as Element).outerHTML))
      .join('') +
    '</head><body>' +
    $('app').outerHTML +
    $('geometry').outerHTML +
    $('viewer').outerHTML +
    '</body></html>';
  for (const b of buttons) {
    const name = b.dataset.i;
    if (name && Object.hasOwn(icons, name))
      b.insertAdjacentHTML('afterbegin', icon(name as keyof typeof icons));
  }
  let timer: number;
  function message(t: string) {
    clearTimeout(timer);
    $('note').textContent = t;
    $('note').hidden = false;
    timer = window.setTimeout(() => ($('note').hidden = true), 2600);
  }
  $('save').onclick = () => {
    const link = document.createElement('a');
    link.download = 'BMW-B48-Explosionsansicht.html';
    link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
  if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      message('Vollbild ist in diesem Browser gesperrt.');
    }
  };
  document.addEventListener('fullscreenchange', () =>
    document.fullscreenElement
      ? setButton('fullscreen', 'exit', 'Vollbild beenden')
      : setButton('fullscreen', 'full', 'Vollbild'),
  );
}
