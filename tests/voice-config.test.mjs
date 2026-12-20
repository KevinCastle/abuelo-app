import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const configuration = () => ({ catalogVersion: 1, settings: {
  modoPorDefecto:'cuadricula', msPorCategoria:2500, msPorOpcion:2500, vueltasMaximas:2,
  msAntirrebote:350, msMantenerAyuda:3000, repetirAyuda:false, velocidadVoz:.85,
  voiceLanguage:'auto', repeticionesAlElegir:2, msEsperaPulsos:1500, msConfirmar:5000,
  msInactivoPulsos:10000, msAntirrebotePulsos:150, msInactivoCuadricula:20000,
}, categories:[{id:'need',options:[{kind:'need.water',label:'Agua',phrase:'Agua fresca por favor'}]}] });
const tick = () => new Promise(resolve => setImmediate(resolve));
function setup() {
  const applied=[], saved=[], queries=[], timers=[];
  const state={ identity:'one' }, window={}, navigator={onLine:true}, document={hidden:false};
  let idle=true, result={version:1,config:configuration()};
  runInNewContext(readFileSync(new URL('../voice-config.js',import.meta.url),'utf8'),{
    window,navigator,document,setInterval: fn=>timers.push(fn),addEventListener(){},
  });
  const api=window.VoiceConfig;
  api.attach({ isIdle:()=>idle,apply:c=>applied.push(c) });
  api.connect({read:()=>state.identity?state:null, fetch:async v=>{queries.push(v);return typeof result==='function'?result():result}, save:(c,id)=>saved.push({c,id})});
  return {api,applied,saved,queries,state,navigator,document,timers,setIdle:v=>{idle=v},setResult:v=>{result=v}};
}

test('valida límites, catálogo y estructura antes de reemplazar el tablero', async()=>{
  const h=setup(); await tick();assert(h.api.validate(configuration()));
  for(const change of [
    c=>c.settings.msPorCategoria=100,
    c=>c.categories.push(c.categories[0]),
    c=>c.categories[0].options=[],
    c=>c.categories[0].options[0].kind='feel.cold',
    c=>c.categories[0].options[0].phrase='<img src=x>',
    c=>c.categories[0].options[0].phrase='visita https://ejemplo.com',
    c=>c.categories[0].options[0].phrase='www.ejemplo.com',
    c=>c.settings.voiceLanguage='en-US',
    c=>c.settings.extra=true,
    c=>c.catalogVersion=2,
  ]){const c=configuration();change(c);assert.equal(h.api.validate(c),false)}
});

test('aplica solo en reposo y confirma después la versión aplicada',async()=>{
  const h=setup();h.setIdle(false);await tick();
  // La copia de fábrica ya estaba en reposo al conectar. La descarga nueva espera.
  assert.equal(h.api.version(),0);
  const count=h.applied.length;
  await h.api.refresh(true);assert.equal(h.applied.length,count);
  h.setIdle(true);await h.api.refresh(true);assert.equal(h.api.version(),1);
  assert.equal(h.saved.at(-1).c.version,1);assert.equal(h.saved.at(-1).id,'one');
  await h.api.refresh(true);assert.equal(h.queries.at(-1),1);
});

test('una respuesta inválida o un error conserva la última versión',async()=>{
  const h=setup();await tick();assert.equal(h.api.version(),1);
  const count=h.applied.length;
  h.setResult({version:2,config:{catalogVersion:9}});await h.api.refresh(true);
  h.setResult(()=>{throw Error('offline')});await h.api.refresh(true);
  assert.equal(h.api.version(),1);assert.equal(h.applied.length,count);
});

test('otro vínculo restaura fábrica y nunca hereda la configuración anterior',async()=>{
  const h=setup();await tick();assert.equal(h.api.version(),1);
  h.state.identity='two';h.navigator.onLine=false;h.setIdle(false);
  await h.api.refresh(true);assert.equal(h.api.canSend(),false);
  h.setIdle(true);await h.api.refresh(true);assert.equal(h.api.canSend(),true);
  assert.equal(h.api.version(),0);assert.equal(h.applied.at(-1),null);
});

test('la copia del mismo vínculo funciona al reiniciar sin conexión',async()=>{
  const h=setup();await tick();h.state.identity='cached';
  h.state.saved={version:3,config:configuration()};h.navigator.onLine=false;
  await h.api.refresh(true);assert.equal(h.api.version(),3);
  assert.equal(h.applied.at(-1).categories[0].options[0].phrase,'Agua fresca por favor');
  h.state.identity=null;await h.api.refresh(true);assert.equal(h.applied.at(-1),null);
});

test('una descarga vieja no cruza vínculos ni aplica en segundo plano',async()=>{
  const h=setup();await tick();let done;
  h.setResult(()=>new Promise(resolve=>{done=resolve}));
  const pending=h.api.refresh(true);h.state.identity='other';
  done({version:20,config:configuration()});await pending;
  assert.equal(h.api.version(),1);
  h.document.hidden=true;h.state.saved={version:4,config:configuration()};
  await h.api.refresh(true);assert.equal(h.api.version(),0);
  h.navigator.onLine=false;h.document.hidden=false;await h.api.refresh(true);
  assert.equal(h.api.version(),4);
});
