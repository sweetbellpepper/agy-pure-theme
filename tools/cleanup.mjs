import { clearInjectedDomViaCdp } from '../src/installer.mjs';

const res = await clearInjectedDomViaCdp();
console.log(JSON.stringify({ ok: true, ...res }, null, 2));
