async function loadJSON(name){ try{ const r = await fetch(`data/${name}.json`); if(!r.ok) return null; return await r.json() }catch(e){return null} }
const DATA_PREFIX='ndri_'
function getLocal(name){ return JSON.parse(localStorage.getItem(DATA_PREFIX+name) || '[]') }
function saveLocal(name, arr){ localStorage.setItem(DATA_PREFIX+name, JSON.stringify(arr)) }

document.getElementById('addBtn').addEventListener('click', async ()=>{
  const token = document.getElementById('token').value.trim();
  const admin = await loadJSON('admin');
  if(!admin || admin.token !== token){ alert('Invalid token'); return }
  const ds = document.getElementById('dataset').value;
  let payload = {}
  try{ payload = JSON.parse(document.getElementById('payload').value) }catch(e){ alert('Invalid JSON'); return }
  payload.id = Date.now(); payload.created = new Date().toISOString();
  const cur = getLocal(ds); cur.unshift(payload); saveLocal(ds, cur);
  document.getElementById('res').innerText = JSON.stringify({success:true,entry:payload},null,2)
})

document.getElementById('viewLocal').addEventListener('click', ()=>{
  const keys = Object.keys(localStorage).filter(k=>k.startsWith(DATA_PREFIX));
  const dump = {};
  keys.forEach(k=>dump[k]=JSON.parse(localStorage.getItem(k)))
  document.getElementById('localDump').innerText = JSON.stringify(dump,null,2)
})

document.getElementById('clearLocal').addEventListener('click', ()=>{
  if(!confirm('Clear all local overrides?')) return;
  const keys = Object.keys(localStorage).filter(k=>k.startsWith(DATA_PREFIX));
  keys.forEach(k=>localStorage.removeItem(k));
  document.getElementById('localDump').innerText = '';
  alert('Cleared')
})
