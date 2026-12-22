// Fonctions propres à l'APK Android ; le navigateur garde son comportement habituel.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const native = Capacitor.isNativePlatform();
const AppTools = registerPlugin('AppTools');
export const printPage = name => native ? AppTools.print({ name }) : window.print();
export async function saveText(name, text, type) {
  if (native) {
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: 'utf8' });
    try { await Share.share({ title: name, dialogTitle: name, files: [uri] }); } catch (e) { if (!/cancel/i.test(e?.message)) throw e; }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
