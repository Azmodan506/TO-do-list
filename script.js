// Manejo de tareas con localStorage
const STORAGE_KEY = 'tdl_tasks_v1';
const ADMIN_HASH_KEY = 'tdl_admin_hash_v1';
const ADMIN_USER_KEY = 'tdl_admin_user_v1';
let isAdmin = false;
const JSONBIN_KEY = 'tdl_jsonbin_key';
const JSONBIN_BINKEY = 'tdl_jsonbin_binid';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }

function todayISO(d = new Date()){ return d.toISOString().slice(0,10); }

function loadAll(){
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
  catch(e){ console.error(e); return {}; }
}

function saveAll(data){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

function getTasksFor(date){ const all = loadAll(); return all[date] || []; }

function setTasksFor(date, arr){ const all = loadAll(); all[date] = arr; saveAll(all); }

// UI helpers
function renderTasks(date){
  const list = document.getElementById('tasksList');
  list.innerHTML = '';
  const rawTasks = getTasksFor(date);
  const filter = document.getElementById('filterCategory') ? document.getElementById('filterCategory').value : 'all';
  const statusFilter = document.getElementById('filterStatus') ? document.getElementById('filterStatus').value : 'all';
  let tasks = filter === 'all' ? rawTasks.slice() : rawTasks.filter(t=> t.category === filter);
  if(statusFilter !== 'all'){
    tasks = tasks.filter(t => statusFilter === 'completed' ? !!t.completed : !t.completed);
  }
  if(tasks.length === 0){
    list.innerHTML = '<li class="list-group-item text-muted">No hay tareas para esta fecha.</li>';
    return;
  }
  tasks.forEach(t => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-start';
    const left = document.createElement('div');
    left.className = 'form-check';
    const checkbox = document.createElement('input');
    checkbox.className = 'form-check-input me-2';
    checkbox.type = 'checkbox';
    checkbox.checked = !!t.completed;
    checkbox.onchange = ()=>{ t.completed = checkbox.checked; updateTask(date, t); };
    const label = document.createElement('label');
    label.className = 'form-check-label';
    label.innerHTML = `<strong>${escapeHtml(t.text)}</strong> <small class="text-muted">[${categoryLabel(t.category)}]</small>`;
    if(t.completed) label.style.textDecoration = 'line-through';
    left.appendChild(checkbox); left.appendChild(label);
    const right = document.createElement('div');
    right.innerHTML = `<button class="btn btn-sm btn-outline-danger">Eliminar</button>`;
    right.firstChild.onclick = ()=>{ deleteTask(date, t.id); };
    li.appendChild(left); li.appendChild(right);
    list.appendChild(li);
  });
}

function categoryLabel(c){ return c === 'urgente' ? 'Urgente' : c === 'importante' ? 'Importante' : 'No importante'; }

function addTask(date, text, category){
  const tasks = getTasksFor(date);
  const t = { id: uid(), text: text.trim(), category, completed: false, createdAt: new Date().toISOString() };
  tasks.push(t); setTasksFor(date, tasks); renderTasks(currentDate());
}

function updateTask(date, task){
  const tasks = getTasksFor(date).map(t=> t.id===task.id ? task : t);
  setTasksFor(date, tasks); renderTasks(currentDate());
}

function deleteTask(date, id){
  const tasks = getTasksFor(date).filter(t=> t.id !== id);
  setTasksFor(date, tasks); renderTasks(currentDate());
}

function currentDate(){ return document.getElementById('currentDate').value; }

function setCurrentDate(d){ document.getElementById('currentDate').value = d; document.getElementById('taskDate').value = d; renderTasks(d); }

function changeDateBy(days){ const d = new Date(currentDate()); d.setDate(d.getDate() + days); setCurrentDate(todayISO(d)); }

function monthSummaryFor(date){
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth();
  const all = loadAll();
  const summary = {};
  Object.keys(all).forEach(key=>{
    const kd = new Date(key + 'T00:00:00');
    if(kd.getFullYear()===year && kd.getMonth()===month){
      summary[key] = all[key].length;
    }
  });
  return summary;
}

function renderMonthSummary(date){
  const container = document.getElementById('monthSummary');
  const summary = monthSummaryFor(date);
  const keys = Object.keys(summary).sort();
  if(keys.length===0){ container.innerHTML = '<p class="small text-muted">No hay registros para este mes.</p>'; return; }
  let html = '<ul class="list-group">';
  keys.forEach(k=> html += `<li class="list-group-item d-flex justify-content-between"><span>${k}</span><span>${summary[k]} tareas</span></li>`);
  html += '</ul>';
  container.innerHTML = html;
}

function escapeHtml(s){ return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// Init
document.addEventListener('DOMContentLoaded', ()=>{
  const cur = todayISO();
  document.getElementById('currentDate').value = cur;
  document.getElementById('taskDate').value = cur;
  renderTasks(cur);

  document.getElementById('taskForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const text = document.getElementById('taskText').value;
    const cat = document.getElementById('taskCategory').value;
    const date = document.getElementById('taskDate').value || todayISO();
    if(text.trim()){ addTask(date, text, cat); document.getElementById('taskText').value = ''; }
  });

  document.getElementById('currentDate').addEventListener('change', e=>{ setCurrentDate(e.target.value); });
  document.getElementById('prevDay').addEventListener('click', ()=> changeDateBy(-1));
  document.getElementById('nextDay').addEventListener('click', ()=> changeDateBy(1));
  document.getElementById('viewMonth').addEventListener('click', ()=> renderMonthSummary(currentDate()));
  const fc = document.getElementById('filterCategory');
  if(fc) fc.addEventListener('change', ()=> renderTasks(currentDate()));
  const fs = document.getElementById('filterStatus');
  if(fs) fs.addEventListener('change', ()=> renderTasks(currentDate()));
  const exp = document.getElementById('exportCSV');
  if(exp) exp.addEventListener('click', ()=> exportMonthCSV(currentDate()));
  const expDay = document.getElementById('exportDayCSV');
  if(expDay) expDay.addEventListener('click', ()=> exportDayCSV(currentDate()));
  // initialize calendar
  initCalendar();

  // admin button
  const adminBtn = document.getElementById('adminBtn');
  if(adminBtn) adminBtn.addEventListener('click', ()=>{
    const loginModalEl = document.getElementById('adminLoginModal');
    const loginModal = new bootstrap.Modal(loginModalEl);
    loginModal.show();
  });

  // ensure admin user+hash exist (set defaults if missing)
  (async ()=>{
    const defaultUser = 'maximo2023';
    const defaultPwd = 'losmercenarios2023';
    if(!localStorage.getItem(ADMIN_USER_KEY) || !localStorage.getItem(ADMIN_HASH_KEY)){
      const h = await hashPassword(defaultPwd);
      localStorage.setItem(ADMIN_USER_KEY, defaultUser);
      localStorage.setItem(ADMIN_HASH_KEY, h);
      console.info('Credenciales admin iniciales:', defaultUser);
    }
  })();

  // admin login handlers
  const adminLoginBtn = document.getElementById('adminLoginBtn');
  if(adminLoginBtn) adminLoginBtn.addEventListener('click', async ()=>{
    const user = (document.getElementById('adminUserInput').value || '').trim();
    const val = document.getElementById('adminPasswordInput').value || '';
    const storedUser = localStorage.getItem(ADMIN_USER_KEY) || '';
    const loginModalEl = document.getElementById('adminLoginModal');
    const loginModal = bootstrap.Modal.getInstance(loginModalEl);
    if(user !== storedUser){ alert('Usuario incorrecto'); return; }
    const ok = await verifyAdminPassword(val);
    if(ok){
      isAdmin = true;
      if(loginModal) loginModal.hide();
      const panelEl = document.getElementById('adminPanelModal');
      const panel = new bootstrap.Modal(panelEl);
      panel.show();
    } else {
      alert('Contraseña incorrecta');
    }
  });

  // admin panel actions
  const adminExportAll = document.getElementById('adminExportAll');
  if(adminExportAll) adminExportAll.addEventListener('click', ()=> exportAllCSV());
  // jsonbin inputs / actions
  const jbKeyInput = document.getElementById('jsonbinKey');
  const jbBinInput = document.getElementById('jsonbinBinId');
  // populate saved values
  if(jbKeyInput) jbKeyInput.value = localStorage.getItem(JSONBIN_KEY) || '';
  if(jbBinInput) jbBinInput.value = localStorage.getItem(JSONBIN_BINKEY) || '';
  const jbCreate = document.getElementById('jsonbinCreate');
  const jbSave = document.getElementById('jsonbinSave');
  const jbLoad = document.getElementById('jsonbinLoad');
  const jbMigrate = document.getElementById('jsonbinMigrate');
  if(jbCreate) jbCreate.addEventListener('click', async ()=>{
    const key = jbKeyInput.value.trim();
    if(!key){ alert('Ingresa tu API Key (X-Master-Key)'); return; }
    try{
      const res = await createJsonbin(key);
      if(res && res.id){ jbBinInput.value = res.id; localStorage.setItem(JSONBIN_BINKEY, res.id); localStorage.setItem(JSONBIN_KEY, key); alert('Bin creado: '+res.id); }
      else alert('No se pudo crear el bin. Revisa la consola.');
    }catch(e){ console.error(e); alert('Error creando bin: '+e.message); }
  });
  if(jbSave) jbSave.addEventListener('click', async ()=>{
    const key = jbKeyInput.value.trim(); const bin = jbBinInput.value.trim();
    if(!key || !bin){ alert('API Key y Bin ID son requeridos para guardar'); return; }
    try{ await saveToJsonbin(key, bin); localStorage.setItem(JSONBIN_KEY, key); localStorage.setItem(JSONBIN_BINKEY, bin); alert('Guardado remoto OK'); }
    catch(e){ console.error(e); alert('Error guardando remoto: '+e.message); }
  });
  if(jbLoad) jbLoad.addEventListener('click', async ()=>{
    const key = jbKeyInput.value.trim(); const bin = jbBinInput.value.trim();
    if(!key || !bin){ alert('API Key y Bin ID son requeridos para cargar'); return; }
    try{ const data = await loadFromJsonbin(key, bin); if(typeof data === 'object'){ saveAll(data); renderTasks(currentDate()); renderCalendarView(_calYear,_calMonth); alert('Datos remotos cargados'); } else alert('Respuesta remota no válida'); }
    catch(e){ console.error(e); alert('Error cargando remoto: '+e.message); }
  });
  if(jbMigrate) jbMigrate.addEventListener('click', async ()=>{
    const key = jbKeyInput.value.trim(); let bin = jbBinInput.value.trim();
    if(!key){ alert('API Key requerida'); return; }
    if(!bin){ // create
      try{ const res = await createJsonbin(key); if(res && res.id){ bin = res.id; jbBinInput.value = bin; localStorage.setItem(JSONBIN_BINKEY, bin); } else { alert('No se pudo crear bin'); return; } }catch(e){ console.error(e); alert('Error creando bin: '+e.message); return; }
    }
    try{ await saveToJsonbin(key, bin); localStorage.setItem(JSONBIN_KEY, key); alert('Migración completada'); }
    catch(e){ console.error(e); alert('Error migrando: '+e.message); }
  });
  // export local to file
  const exportLocalBtn = document.getElementById('exportLocalFile');
  if(exportLocalBtn) exportLocalBtn.addEventListener('click', ()=>{
    const data = loadAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'tdl_local_export.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  });
  const adminClearAll = document.getElementById('adminClearAll');
  if(adminClearAll) adminClearAll.addEventListener('click', ()=>{
    if(!confirm('Eliminar todos los datos? Esta acción no se puede deshacer.')) return;
    localStorage.removeItem(STORAGE_KEY); renderTasks(currentDate()); renderCalendarView(_calYear,_calMonth);
    alert('Datos eliminados');
  });
  const adminChangePwdBtn = document.getElementById('adminChangePwdBtn');
  if(adminChangePwdBtn) adminChangePwdBtn.addEventListener('click', async ()=>{
    const oldp = document.getElementById('adminOldPwd').value||'';
    const np1 = document.getElementById('adminNewPwd').value||'';
    const np2 = document.getElementById('adminNewPwd2').value||'';
    if(np1.length < 4){ alert('La nueva contraseña debe tener al menos 4 caracteres'); return; }
    if(np1 !== np2){ alert('Las contraseñas nuevas no coinciden'); return; }
    const ok = await verifyAdminPassword(oldp);
    if(!ok){ alert('Contraseña actual incorrecta'); return; }
    const nh = await hashPassword(np1);
    localStorage.setItem(ADMIN_HASH_KEY, nh);
    alert('Contraseña cambiada');
    document.getElementById('adminOldPwd').value=''; document.getElementById('adminNewPwd').value=''; document.getElementById('adminNewPwd2').value='';
  });
  const adminLogoutBtn = document.getElementById('adminLogoutBtn');
  if(adminLogoutBtn) adminLogoutBtn.addEventListener('click', ()=>{ isAdmin=false; const panelEl = document.getElementById('adminPanelModal'); const panel = bootstrap.Modal.getInstance(panelEl); if(panel) panel.hide(); alert('Sesión cerrada'); });
});

// Admin helpers
async function hashPassword(pwd){
  const enc = new TextEncoder().encode(pwd);
  const hash = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

async function verifyAdminPassword(pwd){
  const stored = localStorage.getItem(ADMIN_HASH_KEY);
  if(!stored) return false;
  const h = await hashPassword(pwd);
  return h === stored;
}

function exportAllCSV(){
  const all = loadAll();
  const rows = [];
  Object.keys(all).forEach(date => {
    all[date].forEach(t=> rows.push({date, text: t.text, category: t.category, completed: t.completed, createdAt: t.createdAt || ''}));
  });
  if(rows.length===0){ alert('No hay datos para exportar'); return; }
  const header = ['fecha','texto','categoria','completada','creada_en'];
  const csv = [header.join(',')].concat(rows.map(r=> [r.date, '"'+r.text.replace(/"/g,'""')+'"', r.category, r.completed ? 'si' : 'no', r.createdAt].join(','))).join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `tareas_todas.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// jsonbin.io helpers (client-side)
async function createJsonbin(apiKey){
  const url = 'https://api.jsonbin.io/v3/b';
  const body = loadAll();
  const res = await fetch(url, {method: 'POST', headers: {'Content-Type':'application/json','X-Master-Key': apiKey}, body: JSON.stringify(body)});
  if(!res.ok) throw new Error('HTTP '+res.status);
  const j = await res.json();
  // try common places for id
  const id = j && (j.metadata && j.metadata.id) || j.id || j.name || null;
  return { id, raw: j };
}

async function saveToJsonbin(apiKey, binId){
  const url = `https://api.jsonbin.io/v3/b/${binId}`;
  const body = loadAll();
  const res = await fetch(url, {method: 'PUT', headers: {'Content-Type':'application/json','X-Master-Key': apiKey}, body: JSON.stringify(body)});
  if(!res.ok) throw new Error('HTTP '+res.status);
  return await res.json();
}

async function loadFromJsonbin(apiKey, binId){
  // try latest
  const url = `https://api.jsonbin.io/v3/b/${binId}/latest`;
  const res = await fetch(url, {method: 'GET', headers: {'X-Master-Key': apiKey}});
  if(!res.ok) throw new Error('HTTP '+res.status);
  const j = await res.json();
  // jsonbin wraps record in 'record' or 'document' or 'data'
  if(j.record) return j.record;
  if(j.document) return j.document;
  if(j && j.hasOwnProperty('data')) return j.data;
  // fallback: return entire body if object
  return j;
}

function exportMonthCSV(date){
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth();
  const all = loadAll();
  const rows = [];
  Object.keys(all).forEach(key=>{
    const kd = new Date(key + 'T00:00:00');
    if(kd.getFullYear()===year && kd.getMonth()===month){
      all[key].forEach(t=> rows.push({date: key, text: t.text, category: t.category, completed: t.completed, createdAt: t.createdAt || ''}));
    }
  });
  if(rows.length===0){ alert('No hay datos para exportar en este mes.'); return; }
  const header = ['fecha','texto','categoria','completada','creada_en'];
  const csv = [header.join(',')].concat(rows.map(r=> [r.date, '"'+r.text.replace(/"/g,'""')+'"', r.category, r.completed ? 'si' : 'no', r.createdAt].join(','))).join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tareas_${year}_${(month+1).toString().padStart(2,'0')}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function exportDayCSV(date){
  const tasks = getTasksFor(date);
  if(!tasks || tasks.length===0){ alert('No hay tareas para exportar en esta fecha.'); return; }
  const header = ['fecha','texto','categoria','completada','creada_en'];
  const rows = tasks.map(t=> [date, '"'+t.text.replace(/"/g,'""')+'"', t.category, t.completed ? 'si' : 'no', t.createdAt || ''].join(','));
  const csv = [header.join(',')].concat(rows).join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tareas_${date}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// Calendar view
function monthLabel(year, month){
  return new Date(year, month, 1).toLocaleString('es-ES', { month: 'long', year: 'numeric' });
}

function renderCalendarView(year, month){
  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';
  const label = document.getElementById('calMonthLabel');
  if(label) label.textContent = monthLabel(year, month);

  // Weekday headers
  const weekdays = ['Do','Lu','Ma','Mi','Ju','Vi','Sa'];
  const headerRow = document.createElement('div');
  headerRow.className = 'calendar-row calendar-header';
  weekdays.forEach(w=>{
    const cell = document.createElement('div');
    cell.className = 'calendar-cell calendar-cell-header';
    cell.textContent = w;
    headerRow.appendChild(cell);
  });
  grid.appendChild(headerRow);

  const first = new Date(year, month, 1);
  const lastDay = new Date(year, month+1, 0).getDate();
  const startWeekday = first.getDay();

  let day = 1;
  // build 6 rows max
  for(let r=0;r<6;r++){
    const row = document.createElement('div');
    row.className = 'calendar-row';
    for(let c=0;c<7;c++){
      const cell = document.createElement('div');
      cell.className = 'calendar-cell';
      if(r===0 && c<startWeekday){
        cell.classList.add('calendar-empty');
      } else if(day > lastDay){
        cell.classList.add('calendar-empty');
      } else {
        const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const tasks = getTasksFor(dateStr) || [];
        const badge = document.createElement('span');
        badge.className = 'badge bg-primary ms-1';
        badge.textContent = tasks.length;
        const num = document.createElement('div');
        num.className = 'calendar-day-number';
        num.textContent = day;
        cell.appendChild(num);
        cell.appendChild(badge);
        cell.onclick = ()=>{ setCurrentDate(dateStr); };
        day++;
      }
      row.appendChild(cell);
    }
    grid.appendChild(row);
  }
}

// calendar navigation state
let _calYear, _calMonth;
function initCalendar(){
  const now = new Date();
  _calYear = now.getFullYear(); _calMonth = now.getMonth();
  const prev = document.getElementById('calPrev');
  const next = document.getElementById('calNext');
  if(prev) prev.addEventListener('click', ()=>{ _calMonth--; if(_calMonth<0){ _calMonth=11; _calYear--; } renderCalendarView(_calYear,_calMonth); });
  if(next) next.addEventListener('click', ()=>{ _calMonth++; if(_calMonth>11){ _calMonth=0; _calYear++; } renderCalendarView(_calYear,_calMonth); });
  renderCalendarView(_calYear, _calMonth);
}

// Re-render calendar when data changes or date changes
const originalSetCurrentDate = setCurrentDate;
function setCurrentDate(d){
  document.getElementById('currentDate').value = d;
  document.getElementById('taskDate').value = d;
  renderTasks(d);
  // keep calendar in sync
  const dd = new Date(d);
  _calYear = dd.getFullYear(); _calMonth = dd.getMonth();
  renderCalendarView(_calYear, _calMonth);
}
