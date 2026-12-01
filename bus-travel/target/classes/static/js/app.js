'use strict';
(() => {
  const API = '/api/v1/bus-bookings';
  const $ = id => document.getElementById(id);
  const fields = ['passengerName','busNumber','source','destination','travelDate','seatNumber','ticketFare'];
  let bookings = [];
  let activeTab = 'add';
  let reportMode = false;
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const todayText = today.toISOString().slice(0,10);

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function alertUser(message, type='success') {
    $('alertArea').innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${escapeHtml(message)}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>`;
    window.scrollTo({top:0,behavior:'smooth'});
  }
  async function api(url=API, options={}) {
    let response;
    try { response = await fetch(url, {headers:{'Accept':'application/json', ...(options.headers||{})}, ...options}); }
    catch (_) { throw new Error('Cannot connect to the Spring Boot server. Start BusTravelApplication and open http://localhost:8080/.'); }
    if (response.status === 204) return null;
    const text = await response.text();
    let data = null;
    if (text) { try { data = JSON.parse(text); } catch (_) { data = {message:text}; } }
    if (!response.ok) {
      let message = data?.message || data?.error || `Server error (${response.status})`;
      if (data?.errors) message = Object.values(data.errors).join(' ');
      throw new Error(message);
    }
    return data;
  }
  function formData() {
    return {
      passengerName:$('passengerName').value.trim(), busNumber:$('busNumber').value.trim(),
      source:$('source').value.trim(), destination:$('destination').value.trim(),
      travelDate:$('travelDate').value, seatNumber:Number($('seatNumber').value), ticketFare:Number($('ticketFare').value)
    };
  }
  function validName(value) { return /^[A-Za-z][A-Za-z .'-]{0,99}$/.test(value); }
  function validate() {
    const d=formData(); let ok=true;
    const checks={
      passengerName:validName(d.passengerName), busNumber:/^[A-Za-z0-9-]{1,20}$/.test(d.busNumber),
      source:/^[A-Za-z][A-Za-z .'-]{0,49}$/.test(d.source), destination:/^[A-Za-z][A-Za-z .'-]{0,49}$/.test(d.destination),
      travelDate:!!d.travelDate && d.travelDate>=todayText, seatNumber:Number.isInteger(d.seatNumber)&&d.seatNumber>=1&&d.seatNumber<=50,
      ticketFare:Number.isFinite(d.ticketFare)&&d.ticketFare>0&&d.ticketFare<=99999999.99
    };
    Object.entries(checks).forEach(([id,pass])=>{ $(id).classList.toggle('is-invalid',!pass); if(!pass)ok=false; });
    if(d.source && d.destination && d.source.toLowerCase()===d.destination.toLowerCase()) { $('destination').classList.add('is-invalid'); ok=false; }
    if(!ok) alertUser('Not applicable — check the highlighted fields. Name and city fields must contain valid letters; seat must be 1–50; fare must be positive; date cannot be in the past.','warning');
    return ok;
  }
  function resetForm() {
    $('bookingForm').reset(); $('bookingId').value=''; $('formTitle').textContent='Add a booking'; $('saveBtn').textContent='Save booking';
    $('travelDate').min=todayText; fields.forEach(id=>$(id).classList.remove('is-invalid')); $('bookingForm').classList.remove('was-validated');
  }
  function showTab(tab, selectedForEdit=false) {
    activeTab=tab; reportMode=false;
    if(tab==='add') resetForm();
    // Opening Edit shows the booking list first. The form appears only after
    // the user chooses a specific booking's Edit button.
    if(tab==='edit' && !selectedForEdit) resetForm();
    document.querySelectorAll('#mainTabs [data-tab]').forEach(button=>button.classList.toggle('active',button.dataset.tab===tab));
    const showForm = tab==='add' || (tab==='edit' && Boolean($('bookingId').value));
    $('formPanel').classList.toggle('d-none',!showForm);
    $('reportPanel').classList.toggle('d-none',tab!=='reports');
    const names={add:'Add a booking',edit:'Choose a booking to edit',delete:'Choose a booking to delete',all:'All bookings',reports:'Report results'};
    $('listTitle').textContent=names[tab]||'Bookings';
    $('actionHeading').textContent=(tab==='edit'||tab==='delete'||tab==='all')?'Actions':'';
    renderRows();
  }
  function updateSummary(rows) {
    $('totalBookings').textContent=rows.length;
    $('upcomingBookings').textContent=rows.filter(b=>b.travelDate>=todayText).length;
    const sum=rows.reduce((total,b)=>total+Number(b.ticketFare||0),0);
    $('totalFare').textContent='₹'+sum.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
  }
  function renderRows() {
    const query=$('quickSearch').value.trim().toLowerCase();
    const rows=bookings.filter(b=>[b.bookingId,b.passengerName,b.busNumber,b.source,b.destination,b.travelDate,b.seatNumber].join(' ').toLowerCase().includes(query));
    $('recordCount').textContent=`${rows.length} of ${bookings.length} booking(s)`;
    $('bookingRows').innerHTML=rows.length?rows.map(b=>{
      let actions='';
      if(activeTab==='edit'||activeTab==='all') actions+=`<button class="btn btn-sm btn-outline-primary me-1" data-edit="${b.bookingId}">Edit</button>`;
      if(activeTab==='delete') actions+=`<button class="btn btn-sm btn-outline-danger" data-delete="${b.bookingId}">Delete</button>`;
      return `<tr><td>#${b.bookingId}</td><td class="fw-semibold">${escapeHtml(b.passengerName)}</td><td><strong>${escapeHtml(b.busNumber)}</strong><br><small>${escapeHtml(b.source)} → ${escapeHtml(b.destination)}</small></td><td>${escapeHtml(b.travelDate)}</td><td>${b.seatNumber}</td><td>₹${Number(b.ticketFare).toFixed(2)}</td><td>${actions}</td></tr>`;
    }).join(''):`<tr><td colspan="7" class="text-center text-secondary py-4">${query?'No matching bookings.':'No bookings found.'}</td></tr>`;
  }
  async function loadBookings(url=API) {
    $('bookingRows').innerHTML='<tr><td colspan="7" class="text-center py-4">Loading bookings…</td></tr>';
    $('recordCount').textContent='Loading records…';
    try {
      const result=await api(url);
      if(!Array.isArray(result)) throw new Error('Unexpected API response. Check the REST API endpoint.');
      bookings=result; renderRows();
      if(url===API) updateSummary(result);
      else { const all=await api(API); updateSummary(Array.isArray(all)?all:bookings); }
    } catch(error) {
      bookings=[]; renderRows(); $('recordCount').textContent='Unable to load records';
      $('bookingRows').innerHTML=`<tr><td colspan="7" class="text-center text-danger py-4">${escapeHtml(error.message)}</td></tr>`;
      alertUser(error.message,'danger');
    }
  }
  function reportFields() {
    const type=$('reportType').value;
    if(type==='route') $('reportFields').innerHTML='<div class="row g-2"><div class="col-md-6"><label class="form-label" for="filterSource">Source</label><input id="filterSource" class="form-control" maxlength="50" placeholder="e.g. Mysuru"></div><div class="col-md-6"><label class="form-label" for="filterDest">Destination</label><input id="filterDest" class="form-control" maxlength="50" placeholder="e.g. Bengaluru"></div></div>';
    else if(type==='date') $('reportFields').innerHTML='<label class="form-label" for="filterDate">Travel date</label><input id="filterDate" type="date" class="form-control">';
    else if(type==='passenger') $('reportFields').innerHTML='<label class="form-label" for="filterPassenger">Passenger name</label><input id="filterPassenger" class="form-control" maxlength="100" placeholder="Enter passenger name">';
    else $('reportFields').innerHTML='<span class="text-secondary">Generate a report containing all bookings.</span>';
  }

  document.querySelectorAll('#mainTabs [data-tab]').forEach(button=>button.addEventListener('click',()=>{
    showTab(button.dataset.tab);
    if(button.dataset.tab==='edit'||button.dataset.tab==='delete'||button.dataset.tab==='all') loadBookings();
    if(button.dataset.tab==='reports') reportFields();
  }));
  $('bookingForm').addEventListener('submit',async event=>{
    event.preventDefault(); if(!validate()) return;
    const id=$('bookingId').value; $('saveBtn').disabled=true;
    try {
      await api(id?`${API}/${id}`:API,{method:id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(formData())});
      alertUser(id?'Booking updated successfully.':'Booking added successfully.'); resetForm(); showTab('all'); await loadBookings();
    } catch(error) { alertUser(error.message,'danger'); }
    finally { $('saveBtn').disabled=false; }
  });
  $('resetBtn').addEventListener('click',resetForm);
  $('refreshBtn').addEventListener('click',()=>loadBookings(reportMode?undefined:API));
  $('quickSearch').addEventListener('input',renderRows);
  $('bookingRows').addEventListener('click',async event=>{
    const edit=event.target.closest('[data-edit]'), del=event.target.closest('[data-delete]');
    if(edit) {
      try {
        const b=await api(`${API}/${edit.dataset.edit}`);
        $('bookingId').value=b.bookingId; fields.forEach(id=>$(id).value=b[id]??'');
        $('formTitle').textContent=`Edit booking #${b.bookingId}`; $('saveBtn').textContent='Update booking';
        showTab('edit',true); window.scrollTo({top:0,behavior:'smooth'});
      } catch(error) { alertUser(error.message,'danger'); }
    }
    if(del && window.confirm(`Delete booking #${del.dataset.delete}? This cannot be undone.`)) {
      try { await api(`${API}/${del.dataset.delete}`,{method:'DELETE'}); alertUser('Booking deleted successfully.'); await loadBookings(); }
      catch(error) { alertUser(error.message,'danger'); }
    }
  });
  $('reportType').addEventListener('change',reportFields);
  $('reportBtn').addEventListener('click',async()=>{
    const type=$('reportType').value; let url=API;
    if(type==='route') {
      const s=$('filterSource').value.trim(), d=$('filterDest').value.trim();
      if(!/^[A-Za-z][A-Za-z .'-]{0,49}$/.test(s)||!/^[A-Za-z][A-Za-z .'-]{0,49}$/.test(d)) return alertUser('Not applicable — enter valid source and destination city names.','warning');
      url+=`/reports/route?source=${encodeURIComponent(s)}&dest=${encodeURIComponent(d)}`;
    } else if(type==='date') {
      const d=$('filterDate').value; if(!d) return alertUser('Choose a travel date.','warning');
      url+=`/reports/date?travelDate=${encodeURIComponent(d)}`;
    } else if(type==='passenger') {
      const n=$('filterPassenger').value.trim(); if(!validName(n)) return alertUser('Not applicable — enter a valid passenger name using letters only.','warning');
      url+=`/reports/passenger?passengerName=${encodeURIComponent(n)}`;
    }
    reportMode=true; $('quickSearch').value=''; showTab('reports'); await loadBookings(url);
  });
  $('clearReportBtn').addEventListener('click',()=>{reportMode=false;$('reportType').value='all';$('quickSearch').value='';reportFields();loadBookings(API);});
  $('travelDate').min=todayText; reportFields(); loadBookings();
})();
