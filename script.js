
// ═══════════════════════════════════
//  STATE
// ═══════════════════════════════════
let currentUser = null; // 'admin' | 'user'
let currentPage = 'page-login';
let loginType = 'admin';
let selectedBookForIssue = null;

const AUTHOR_MAP = {
  'The Great Gatsby':'F. Scott Fitzgerald',
  'To Kill a Mockingbird':'Harper Lee',
  '1984':'George Orwell',
  'A Brief History of Time':'Stephen Hawking',
  'Thinking, Fast and Slow':'Daniel Kahneman',
  'The Alchemist':'Paulo Coelho',
  'Inception':'Christopher Nolan',
  'Interstellar':'Christopher Nolan',
  'Finding Nemo':'Andrew Stanton',
};
const ISSUE_DATE_MAP = {
  'The Great Gatsby':'2025-04-01',
  '1984':'2025-03-25',
  'The Alchemist':'2025-04-10',
};
const RETURN_DATE_MAP = {
  'The Great Gatsby':'2025-04-16',
  '1984':'2025-04-09',
  'The Alchemist':'2025-04-25',
};

// ═══════════════════════════════════
//  PAGE NAVIGATION
// ═══════════════════════════════════
function gotoPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  currentPage = id;
}
function goHome() {
  gotoPage(currentUser === 'admin' ? 'page-admin-home' : 'page-user-home');
}
function setLoginType(t) {
  loginType = t;
  document.querySelectorAll('.login-tab').forEach((el,i) => el.classList.toggle('active', (i===0&&t==='admin')||(i===1&&t==='user')));
}

// ═══════════════════════════════════
//  AUTH
// ═══════════════════════════════════
function doLogin() {
  const id = document.getElementById('login-id').value.trim();
  const pwd = document.getElementById('login-pwd').value.trim();
  const err = document.getElementById('login-error');
  err.classList.remove('show');
  if ((loginType==='admin' && id==='adm' && pwd==='adm') ||
      (loginType==='admin' && id.toLowerCase()==='admin' && pwd.toLowerCase()==='admin')) {
    currentUser = 'admin';
    gotoPage('page-admin-home');
  } else if ((loginType==='user' && id==='user' && pwd==='user')) {
    currentUser = 'user';
    gotoPage('page-user-home');
  } else {
    err.classList.add('show');
  }
}
function doLogout() {
  currentUser = null;
  document.getElementById('login-id').value='';
  document.getElementById('login-pwd').value='';
  gotoPage('page-logout');
}

// ═══════════════════════════════════
//  TRANSACTIONS
// ═══════════════════════════════════
function switchTransTab(tab) {
  document.querySelectorAll('.trans-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.trans-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('ttab-'+tab).classList.add('active');
  document.getElementById('tpanel-'+tab).classList.add('active');
  // Set today's date
  const today = new Date().toISOString().split('T')[0];
  if(tab==='issue'){
    document.getElementById('issue-date').value = today;
    document.getElementById('issue-date').min = today;
    const ret = new Date(); ret.setDate(ret.getDate()+15);
    document.getElementById('issue-return').value = ret.toISOString().split('T')[0];
    document.getElementById('issue-return').max = ret.toISOString().split('T')[0];
  }
  if(tab==='fine') document.getElementById('fine-actual-date').value = today;
}

// AVAILABILITY
function searchAvailability() {
  const book = document.getElementById('avail-book').value;
  const author = document.getElementById('avail-author').value;
  const err = document.getElementById('avail-error');
  if(!book && !author) { err.classList.add('show'); return; }
  err.classList.remove('show');
  const results = [
    {name:'The Great Gatsby', author:'F. Scott Fitzgerald', serial:'FC(B)000001', avail:false},
    {name:'To Kill a Mockingbird', author:'Harper Lee', serial:'FC(B)000003', avail:true},
    {name:'1984', author:'George Orwell', serial:'FC(B)000002', avail:false},
    {name:'A Brief History of Time', author:'Stephen Hawking', serial:'SC(B)000001', avail:true},
    {name:'Thinking, Fast and Slow', author:'Daniel Kahneman', serial:'PD(B)000001', avail:true},
    {name:'The Alchemist', author:'Paulo Coelho', serial:'PD(B)000002', avail:false},
  ].filter(r => (!book || r.name===book) && (!author || r.author===author));
  const tbody = document.getElementById('avail-tbody');
  tbody.innerHTML = results.map(r => `
    <tr>
      <td>${r.name}</td><td>${r.author}</td><td>${r.serial}</td>
      <td><span class="badge-status ${r.avail?'badge-available':'badge-issued'}">${r.avail?'Yes':'No'}</span></td>
      <td>${r.avail?`<input type="radio" name="avail-sel" value="${r.name}" />`:'—'}</td>
    </tr>`).join('');
  document.getElementById('avail-results').style.display='block';
}
function proceedIssue() {
  const sel = document.querySelector('input[name="avail-sel"]:checked');
  if(!sel){alert('Please select a book to issue.');return;}
  selectedBookForIssue = sel.value;
  switchTransTab('issue');
  document.getElementById('issue-book').value = selectedBookForIssue;
  autoFillIssueAuthor();
}

// ISSUE
function autoFillIssueAuthor() {
  const book = document.getElementById('issue-book').value;
  document.getElementById('issue-author').value = AUTHOR_MAP[book] || '';
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('issue-date').value = today;
  document.getElementById('issue-date').min = today;
  const ret = new Date(); ret.setDate(ret.getDate()+15);
  document.getElementById('issue-return').value = ret.toISOString().split('T')[0];
  document.getElementById('issue-return').max = ret.toISOString().split('T')[0];
}
function submitIssue() {
  const book = document.getElementById('issue-book').value;
  const date = document.getElementById('issue-date').value;
  const ret  = document.getElementById('issue-return').value;
  const err  = document.getElementById('issue-error');
  if(!book){showErr(err,'Please select a book.'); return;}
  if(!date){showErr(err,'Issue date is required.'); return;}
  if(!ret){showErr(err,'Return date is required.'); return;}
  const issueD = new Date(date), retD = new Date(ret);
  if(retD < issueD){showErr(err,'Return date cannot be before issue date.'); return;}
  const maxRet = new Date(issueD); maxRet.setDate(maxRet.getDate()+15);
  if(retD > maxRet){showErr(err,'Return date cannot exceed 15 days from issue date.'); return;}
  err.classList.remove('show');
  document.getElementById('confirm-msg').textContent = `Book "${book}" has been issued. Return by ${ret}.`;
  gotoPage('page-confirm');
}

// RETURN
function autoFillReturn() {
  const book = document.getElementById('return-book').value;
  document.getElementById('return-author').value = AUTHOR_MAP[book] || '';
  document.getElementById('return-issue-date').value = ISSUE_DATE_MAP[book] || '';
  document.getElementById('return-date').value = RETURN_DATE_MAP[book] || '';
}
function submitReturn() {
  const book = document.getElementById('return-book').value;
  const serial = document.getElementById('return-serial').value;
  const err = document.getElementById('return-error');
  if(!book){showErr(err,'Please select a book.'); return;}
  if(!serial){showErr(err,'Serial No. is mandatory.'); return;}
  err.classList.remove('show');
  // populate fine page
  document.getElementById('fine-book').value = book;
  document.getElementById('fine-author').value = AUTHOR_MAP[book]||'';
  document.getElementById('fine-serial').value = serial;
  document.getElementById('fine-issue-date').value = ISSUE_DATE_MAP[book]||'';
  document.getElementById('fine-return-date').value = RETURN_DATE_MAP[book]||'';
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('fine-actual-date').value = today;
  calcFine();
  switchTransTab('fine');
}

// FINE
function calcFine() {
  const ret = document.getElementById('fine-return-date').value;
  const actual = document.getElementById('fine-actual-date').value;
  if(!ret||!actual){return;}
  const retD = new Date(ret), actD = new Date(actual);
  const diff = Math.max(0, Math.floor((actD-retD)/(1000*60*60*24)));
  const fine = diff * 10; // ₹10/day
  document.getElementById('fine-amount').textContent = '₹'+fine.toFixed(2);
  const info = document.getElementById('fine-info');
  if(diff>0){ info.textContent = `Book is ${diff} day(s) overdue. Fine: ₹${fine} (₹10/day).`; info.classList.add('show'); }
  else { info.classList.remove('show'); }
}
function submitFine() {
  const fineText = document.getElementById('fine-amount').textContent;
  const finePaid = document.getElementById('fine-paid').checked;
  const err = document.getElementById('fine-error');
  const amount = parseFloat(fineText.replace('₹',''));
  if(amount > 0 && !finePaid){ showErr(err,'Please check "Fine Paid" before completing the return.'); return; }
  err.classList.remove('show');
  document.getElementById('confirm-msg').textContent = `Book returned successfully. Fine collected: ${fineText}.`;
  gotoPage('page-confirm');
}
function cancelTrans() { gotoPage('page-cancel'); }

// ═══════════════════════════════════
//  REPORTS
// ═══════════════════════════════════
function switchReport(tab) {
  document.querySelectorAll('.rep-panel').forEach(p => p.style.display='none');
  document.getElementById('rep-'+tab).style.display='block';
  document.querySelectorAll('[id^="rep-s-"]').forEach(el => el.classList.remove('active'));
  document.getElementById('rep-s-'+tab).classList.add('active');
}

// ═══════════════════════════════════
//  MAINTENANCE
// ═══════════════════════════════════
function switchMaint(panel) {
  document.querySelectorAll('.maint-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('mpanel-'+panel).classList.add('active');
  document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
}
function submitAddMember() {
  const fields=['am-fname','am-lname','am-contact','am-address','am-aadhar','am-start','am-end'];
  const err = document.getElementById('am-error');
  for(const f of fields){ if(!document.getElementById(f).value.trim()){ showErr(err,'All fields are required.'); return; } }
  err.classList.remove('show');
  const suc = document.getElementById('am-success');
  suc.textContent='Membership added successfully!'; suc.style.display='block';
  setTimeout(()=>suc.style.display='none',3000);
}
function lookupMember() {
  const id = document.getElementById('um-id').value.trim();
  if(id==='MEM001'){
    document.getElementById('um-start').value='2024-01-01';
    document.getElementById('um-end').value='2025-01-01';
  }
}
function submitUpdMember() {
  const id = document.getElementById('um-id').value.trim();
  const err = document.getElementById('um-error');
  if(!id){ showErr(err,'Membership Number is mandatory.'); return; }
  err.classList.remove('show');
  const suc = document.getElementById('um-success');
  suc.textContent='Membership updated successfully!'; suc.style.display='block';
  setTimeout(()=>suc.style.display='none',3000);
}
function submitAddBook() {
  const fields=['ab-name','ab-author','ab-cat','ab-cost','ab-date','ab-qty'];
  const err = document.getElementById('ab-error');
  for(const f of fields){ if(!document.getElementById(f).value.trim()){ showErr(err,'All fields are required.'); return; } }
  err.classList.remove('show');
  const suc = document.getElementById('ab-success');
  suc.textContent='Book/Movie added successfully!'; suc.style.display='block';
  setTimeout(()=>suc.style.display='none',3000);
}
function resetAddBook() {
  ['ab-name','ab-author','ab-cost','ab-date'].forEach(f=>document.getElementById(f).value='');
  document.getElementById('ab-cat').value='';
  document.getElementById('ab-qty').value='1';
}
function submitUpdBook() {
  const fields=['ub-name','ub-serial','ub-status','ub-date'];
  const err = document.getElementById('ub-error');
  for(const f of fields){ if(!document.getElementById(f).value.trim()){ showErr(err,'All fields are required.'); return; } }
  err.classList.remove('show');
  const suc = document.getElementById('ub-success');
  suc.textContent='Book/Movie updated successfully!'; suc.style.display='block';
  setTimeout(()=>suc.style.display='none',3000);
}
function submitUserMgmt() {
  const name = document.getElementById('u-name').value.trim();
  const err = document.getElementById('um2-error');
  if(!name){ showErr(err,'Name is required.'); return; }
  err.classList.remove('show');
  const suc = document.getElementById('um2-success');
  suc.textContent=`User "${name}" saved successfully!`; suc.style.display='block';
  setTimeout(()=>suc.style.display='none',3000);
}

// ═══════════════════════════════════
//  MODAL
// ═══════════════════════════════════
let modalCallback = null;
function showModal(title, body, cb) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').textContent = body;
  modalCallback = cb;
  document.getElementById('modal-ok').onclick = () => { closeModal(); if(cb) cb(); };
  document.getElementById('confirm-modal').classList.add('show');
}
function closeModal() { document.getElementById('confirm-modal').classList.remove('show'); }

// ═══════════════════════════════════
//  HELPERS
// ═══════════════════════════════════
function showErr(el, msg) {
  el.textContent = msg;
  el.classList.add('show');
  el.style.display='block';
  setTimeout(()=>el.classList.remove('show'), 5000);
}
function resetForm(...ids) {
  ids.forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
}

// ── keyboard support for login ──
document.addEventListener('keydown', e => {
  if(e.key==='Enter' && currentPage==='page-login') doLogin();
});

// ── init report view ──
switchReport('books');
