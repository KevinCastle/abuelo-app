// Preparar solo la copia aislada de Vercel. Nunca modificar la PWA de la familia.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const read = file => readFileSync(join(dir, file), 'utf8');
const write = (file, value) => writeFileSync(join(dir, file), value);
if (JSON.parse(read('.vercel/project.json')).projectName !== 'tatacare-voz-dev') {
  throw new Error('Se requiere el proyecto separado tatacare-voz-dev.');
}
// El piloto se prepara siempre desde una copia limpia del cliente de desarrollo.
const pilot = process.argv[3] === '--pilot';
const storageKey = pilot ? 'tc-voice-pilot-v1' : 'tc-voice-v1';
const sync = read('voice-sync.js');
if (!sync.includes('https://tatacare-familia-dev.vercel.app')) throw new Error('Usa una copia limpia de Voz.');
if (pilot) {
  write('voice-sync.js', sync.replace('https://tatacare-familia-dev.vercel.app', 'https://tatacare.app')
    .replace('tc-voice-v1', storageKey));
  write('sw.js', read('sw.js').replace(/(mivoz-v\d+)/, '$1-pilot'));
  write('vincular/index.html', read('vincular/index.html').replace(
    'Comparte Ayuda y las frases de las categorías que el propietario active para cada cuidador en TataCare.',
    'Piloto con TataCare real. Comparte Ayuda y las categorías activadas para cada cuidador.'
  ));
}
const manifest = JSON.parse(read('manifest.webmanifest'));
manifest.name = manifest.short_name = 'Voz Dev';
manifest.id = './';
manifest.start_url = './?inicio=dev';
write('manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
const firstLaunch = `<script>
if (location.search === '?inicio=dev') {
  try {
    if (!localStorage.getItem('${storageKey}')) location.replace('./vincular/');
  } catch {}
}
</script>`;
write('vincular/index.html', read('vincular/index.html').replaceAll(/Mi Voz(?: - TataCare)?/g, 'Voz Dev'));
const html = read('index.html')
  .replaceAll(/Mi Voz(?: - TataCare)?/g, 'Voz Dev')
  .replaceAll('https://voz.tatacare.app/', 'https://tatacare-voz-dev.vercel.app/');
write('index.html', html.includes(firstLaunch) ? html : html.replace('</head>', firstLaunch + '\n</head>'));
