window.api = {
  getConfig: async () => window.__DATA.cfg,
  scan: async () => window.__DATA.scan,
  getExtras: async () => ({version: '1.3.0', updateUrl: '', donateQr: null}),
  readImage: async (p) => {
    const r = await fetch(p);
    const b = await r.blob();
    return await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(b);
    });
  },
  unlockOther: async () => ({ok: false, msg: '密码错误'}),
  lockOther: async () => ({ok: true}),
  openExternal: async () => ({ok: true}),
  importFolder: async () => ({ok: false, msg: 'capture stub'}),
  importMods: async () => ({ok: false, msg: 'capture stub'}),
  install: async () => ({ok: true, name: '', disabled: 0}),
  uninstall: async () => ({ok: true, name: ''}),
  deleteMod: async () => ({ok: true}),
  setPreview: async () => ({ok: true}),
  launchGame: async () => ({ok: true}),
  resign: async () => ({ok: true}),
  saveConfig: async () => ({ok: true}),
  detectRoot: async () => ({ok: false}),
  pickRoot: async () => ({ok: false}),
  openPath: async () => ({ok: true}),
  winMin: () => {},
  winClose: () => {},
};