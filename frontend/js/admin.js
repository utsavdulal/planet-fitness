/* Planet Fitness Itahari — Admin JS */
const API = "";
let token = localStorage.getItem("pfi_admin_token") || null;

document.addEventListener("DOMContentLoaded", () => {
  token ? verifyAndEnter() : showLogin();
  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("logoutBtn").addEventListener("click", handleLogout);
  document.getElementById("sidebarToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });
  document.querySelectorAll(".nav-item[data-page]").forEach(item => {
    item.addEventListener("click", e => {
      e.preventDefault();
      switchPage(item.dataset.page);
      document.getElementById("sidebar").classList.remove("open");
    });
  });
  setupSubForm();
  setupAnnForm();
  setupEditModal();
  document.getElementById("memberSearch").addEventListener("input", e => {
    renderMembers(allMembers.filter(m =>
      m.name.toLowerCase().includes(e.target.value.toLowerCase()) ||
      m.email.toLowerCase().includes(e.target.value.toLowerCase())
    ));
  });
});

/* ---- AUTH ---- */
function showLogin() {
  document.getElementById("loginScreen").style.display = "flex";
  document.getElementById("adminDash").style.display   = "none";
}

function showDash(user) {
  document.getElementById("loginScreen").style.display = "none";
  document.getElementById("adminDash").style.display   = "grid";
  document.getElementById("adminName").textContent     = user.name || "Admin";
  switchPage("dashboard");
}

async function verifyAndEnter() {
  try {
    const res = await apiFetch("/api/auth/me");
    if (res.success && res.user.role === "admin") { showDash(res.user); }
    else { clearAuth(); showLogin(); }
  } catch { clearAuth(); showLogin(); }
}

async function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;
  const btn      = document.getElementById("loginBtn");
  const status   = document.getElementById("loginStatus");
  btn.textContent = "Logging in..."; btn.disabled = true;
  try {
    const res  = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success && data.user.role === "admin") {
      token = data.token;
      localStorage.setItem("pfi_admin_token", token);
      showDash(data.user);
    } else if (data.success) {
      setStatus(status, "Access denied. Admin only.", "error");
    } else {
      setStatus(status, data.message || "Login failed.", "error");
    }
  } catch { setStatus(status, "Network error. Is the server running?", "error"); }
  finally { btn.textContent = "Login"; btn.disabled = false; }
}

function handleLogout() { clearAuth(); showLogin(); }
function clearAuth() { token = null; localStorage.removeItem("pfi_admin_token"); }

/* ---- NAVIGATION ---- */
const pageTitles = { dashboard:"Dashboard", members:"Members", contacts:"Messages", reviews:"Reviews", subscriptions:"Subscriptions", announcements:"Announcements" };

function switchPage(page) {
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  const nav  = document.querySelector(`.nav-item[data-page="${page}"]`);
  const pg   = document.getElementById(`page-${page}`);
  if (nav) nav.classList.add("active");
  if (pg)  pg.classList.add("active");
  document.getElementById("pageTitle").textContent = pageTitles[page] || page;
  const loaders = { dashboard:loadDashboard, members:loadMembers, contacts:loadContacts, reviews:loadReviews, announcements:loadAnnouncements };
  if (loaders[page]) loaders[page]();
}

/* ---- DASHBOARD ---- */
async function loadDashboard() {
  try {
    const data = await apiFetch("/api/admin/stats");
    if (!data.success) return;
    const d = data.data;
    setText("statTotal",   d.totalMembers);
    setText("statActive",  d.activeMembers);
    setText("statUnread",  d.unreadContacts);
    setText("statPending", d.pendingReviews);
    updateBadge("contactsBadge", d.unreadContacts);
    updateBadge("reviewsBadge",  d.pendingReviews);

    const pb = document.getElementById("planBreakdown");
    pb.innerHTML = "";
    const total = (d.membersByPlan || []).reduce((a,b) => a + Number(b.count), 0) || 1;
    (d.membersByPlan || []).forEach(row => {
      const pct = Math.round((Number(row.count) / total) * 100);
      pb.innerHTML += `<div class="plan-row">
        <span class="plan-name">${cap(row.plan)}</span>
        <div class="plan-bar-wrap"><div class="plan-bar" style="width:${pct}%"></div></div>
        <span class="plan-count">${row.count}</span></div>`;
    });
    if (!d.membersByPlan || !d.membersByPlan.length) {
      pb.innerHTML = '<p style="color:var(--muted);font-size:.85rem">No members yet.</p>';
    }

    const rc = document.getElementById("recentContacts");
    rc.innerHTML = "";
    if (!d.recentContacts || !d.recentContacts.length) {
      rc.innerHTML = '<p style="color:var(--muted);font-size:.85rem">No messages yet.</p>';
    } else {
      d.recentContacts.forEach(c => {
        rc.innerHTML += `<div class="recent-item">
          <div class="recent-item-dot"></div>
          <div class="recent-item-content">
            <strong>${esc(c.name)} — ${esc(c.subject)}</strong>
            <span>${esc(c.email)} · ${ago(c.created_at)}</span>
          </div></div>`;
      });
    }
  } catch(err) { console.error("Dashboard error:", err); }
}

/* ---- MEMBERS ---- */
let allMembers = [];
async function loadMembers() {
  try {
    const data = await apiFetch("/api/admin/members");
    if (!data.success) return;
    allMembers = data.data || [];
    renderMembers(allMembers);
  } catch(err) { console.error(err); }
}

function renderMembers(members) {
  const tbody = document.getElementById("membersBody");
  if (!members.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:32px">No members found.</td></tr>`;
    return;
  }
  tbody.innerHTML = members.map(m => `
    <tr>
      <td>${esc(m.name)}</td>
      <td>${esc(m.email)}</td>
      <td>${m.phone || "—"}</td>
      <td><span class="badge badge-${m.plan}">${cap(m.plan||"basic")}</span></td>
      <td>${m.plan_expiry ? String(m.plan_expiry).substring(0,10) : "—"}</td>
      <td><span class="badge badge-${m.is_active ? 'active':'inactive'}">${m.is_active ? "Active":"Inactive"}</span></td>
      <td>${m.joined_at ? String(m.joined_at).substring(0,10) : "—"}</td>
      <td><button class="btn btn-sm btn-outline" onclick="openEditModal(${m.id},'${m.plan||"basic"}','${m.plan_expiry||""}',${m.is_active})">Edit</button></td>
    </tr>`).join("");
}

/* ---- CONTACTS ---- */
async function loadContacts() {
  try {
    const data = await apiFetch("/api/admin/contacts");
    const tbody = document.getElementById("contactsBody");
    if (!data.success || !data.data.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:32px">No messages yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = data.data.map(c => `
      <tr>
        <td>${esc(c.name)}</td>
        <td>${esc(c.email)}</td>
        <td>${c.phone||"—"}</td>
        <td>${esc(c.subject)}</td>
        <td style="max-width:180px;white-space:normal">${esc(String(c.message).substring(0,80))}${c.message.length>80?"…":""}</td>
        <td>${c.created_at ? String(c.created_at).substring(0,10):"—"}</td>
        <td><span class="badge badge-${c.status}">${c.status}</span></td>
        <td>
          <select class="search-input" style="width:100px;padding:5px 8px;font-size:.78rem"
            onchange="updateContact(${c.id},this.value)">
            <option value="unread"  ${c.status==="unread" ?"selected":""}>Unread</option>
            <option value="read"    ${c.status==="read"   ?"selected":""}>Read</option>
            <option value="replied" ${c.status==="replied"?"selected":""}>Replied</option>
          </select>
        </td>
      </tr>`).join("");
  } catch(err) { console.error(err); }
}

async function updateContact(id, status) {
  await apiFetch(`/api/admin/contacts/${id}`, "PUT", { status });
  loadDashboard();
}

/* ---- REVIEWS ---- */
async function loadReviews() {
  try {
    const data = await apiFetch("/api/admin/reviews");
    const grid = document.getElementById("reviewsAdminGrid");
    if (!data.success || !data.data.length) {
      grid.innerHTML = '<p style="color:var(--muted)">No reviews yet.</p>';
      return;
    }
    grid.innerHTML = data.data.map(r => {
      const initials = r.member_name.split(" ").map(n=>n[0]).join("").substring(0,2).toUpperCase();
      const stars    = "★".repeat(r.rating)+"☆".repeat(5-r.rating);
      return `<div class="review-admin-card ${r.is_approved ? 'approved':'pending'}">
        <div class="rac-header">
          <div class="rac-avatar">${initials}</div>
          <div class="rac-meta"><strong>${esc(r.member_name)}</strong><span>${ago(r.created_at)}</span></div>
          <div class="rac-stars">${stars}</div>
        </div>
        <p class="rac-text">"${esc(r.review_text)}"</p>
        <div class="rac-actions">
          ${!r.is_approved
            ? `<button class="btn btn-sm btn-primary" onclick="approveReview(${r.id},1)">✓ Approve</button>`
            : `<button class="btn btn-sm btn-outline" style="color:#38ef7d;border-color:#38ef7d" disabled>Approved</button>`}
          <button class="btn btn-sm btn-outline" style="color:#f5576c;border-color:rgba(245,87,108,.3)" onclick="approveReview(${r.id},0)">✗ Reject</button>
        </div></div>`;
    }).join("");
  } catch(err) { console.error(err); }
}

async function approveReview(id, val) {
  await apiFetch(`/api/admin/reviews/${id}`, "PUT", { is_approved: val });
  loadReviews(); loadDashboard();
}

/* ---- SUBSCRIPTIONS ---- */
function setupSubForm() {
  const addBtn  = document.getElementById("addSubBtn");
  const subForm = document.getElementById("subForm");
  const cancelBtn = document.getElementById("subCancelBtn");
  const submitBtn = document.getElementById("subSubmitBtn");
  const status    = document.getElementById("subStatus");

  addBtn.addEventListener("click", () => {
    subForm.style.display = "block"; addBtn.style.display = "none";
    const today = new Date().toISOString().substring(0,10);
    const next  = new Date(Date.now()+30*24*60*60*1000).toISOString().substring(0,10);
    document.getElementById("subStart").value = today;
    document.getElementById("subEnd").value   = next;
  });
  cancelBtn.addEventListener("click", () => { subForm.style.display="none"; addBtn.style.display="block"; });
  submitBtn.addEventListener("click", async () => {
    const body = {
      member_id:     +document.getElementById("subMemberId").value,
      plan_id:       +document.getElementById("subPlanId").value,
      start_date:    document.getElementById("subStart").value,
      end_date:      document.getElementById("subEnd").value,
      amount_paid:   +document.getElementById("subAmount").value,
      payment_method:document.getElementById("subPayMethod").value,
      notes:         document.getElementById("subNotes").value,
    };
    if (!body.member_id||!body.start_date||!body.end_date||!body.amount_paid) {
      setStatus(status,"Fill in all required fields.","error"); return;
    }
    submitBtn.disabled = true;
    try {
      const data = await apiFetch("/api/admin/subscriptions","POST",body);
      if (data.success) { setStatus(status,"✓ "+data.message,"success"); subForm.style.display="none"; addBtn.style.display="block"; }
      else setStatus(status,"✗ "+data.message,"error");
    } catch { setStatus(status,"✗ Network error.","error"); }
    finally { submitBtn.disabled = false; }
  });
}

/* ---- ANNOUNCEMENTS ---- */
async function loadAnnouncements() {
  try {
    const data = await apiFetch("/api/admin/announcements");
    const list = document.getElementById("annList");
    list.innerHTML = "";
    if (!data.data||!data.data.length) { list.innerHTML='<p style="color:var(--muted)">No announcements yet.</p>'; return; }
    data.data.forEach(a => {
      list.innerHTML += `<div class="ann-item">
        <div><strong>${esc(a.title)}</strong><p>${esc(a.content)}</p></div>
        <span class="ann-date">${a.created_at ? String(a.created_at).substring(0,10):""}</span></div>`;
    });
  } catch(err) { console.error(err); }
}

function setupAnnForm() {
  document.getElementById("annSubmitBtn").addEventListener("click", async () => {
    const title   = document.getElementById("annTitle").value.trim();
    const content = document.getElementById("annContent").value.trim();
    const status  = document.getElementById("annStatus");
    if (!title||!content) { setStatus(status,"Title and content required.","error"); return; }
    try {
      const data = await apiFetch("/api/admin/announcements","POST",{title,content});
      if (data.success) {
        setStatus(status,"✓ Posted!","success");
        document.getElementById("annTitle").value = "";
        document.getElementById("annContent").value = "";
        loadAnnouncements();
      } else setStatus(status,"✗ "+data.message,"error");
    } catch { setStatus(status,"✗ Error.","error"); }
  });
}

/* ---- EDIT MEMBER MODAL ---- */
function openEditModal(id, plan, expiry, isActive) {
  document.getElementById("editMemberId").value = id;
  document.getElementById("editPlan").value     = plan||"basic";
  document.getElementById("editExpiry").value   = expiry ? String(expiry).substring(0,10):"";
  document.getElementById("editActive").value   = isActive?"1":"0";
  document.getElementById("editStatus").textContent = "";
  document.getElementById("editModal").style.display = "flex";
}

function setupEditModal() {
  document.getElementById("editCancelBtn").addEventListener("click", () => {
    document.getElementById("editModal").style.display = "none";
  });
  document.getElementById("editModal").addEventListener("click", e => {
    if (e.target === document.getElementById("editModal"))
      document.getElementById("editModal").style.display = "none";
  });
  document.getElementById("editSaveBtn").addEventListener("click", async () => {
    const id     = document.getElementById("editMemberId").value;
    const plan   = document.getElementById("editPlan").value;
    const expiry = document.getElementById("editExpiry").value;
    const active = +document.getElementById("editActive").value;
    const status = document.getElementById("editStatus");
    try {
      const data = await apiFetch(`/api/admin/members/${id}`,"PUT",{ plan, plan_expiry:expiry||null, is_active:active });
      if (data.success) {
        setStatus(status,"✓ Saved!","success");
        setTimeout(() => { document.getElementById("editModal").style.display="none"; loadMembers(); }, 800);
      } else setStatus(status,"✗ "+data.message,"error");
    } catch { setStatus(status,"✗ Error.","error"); }
  });
}

/* ---- HELPERS ---- */
async function apiFetch(path, method="GET", body=null) {
  const opts = { method, headers: { "Content-Type":"application/json" } };
  if (token) opts.headers.Authorization = `Bearer ${token}`;
  if (body)  opts.body = JSON.stringify(body);
  const res = await fetch(API+path, opts);
  if (res.status === 401) { clearAuth(); showLogin(); throw new Error("Unauthorized"); }
  return res.json();
}

function setStatus(el, msg, type) {
  if (!el) return;
  el.textContent = msg; el.className = `form-status ${type}`;
  if (type==="success") setTimeout(()=>{ el.textContent=""; el.className="form-status"; }, 3000);
}

function updateBadge(id, count) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = count; el.style.display = count>0 ? "inline":"none";
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val ?? "0";
}

function cap(s) { return s ? s.charAt(0).toUpperCase()+s.slice(1) : ""; }

function esc(str) {
  if (!str) return "";
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(String(str)));
  return d.innerHTML;
}

function ago(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff/60000);
  if (mins < 60)  return mins+"m ago";
  const hrs = Math.floor(mins/60);
  if (hrs < 24)   return hrs+"h ago";
  const days = Math.floor(hrs/24);
  if (days < 30)  return days+"d ago";
  return Math.floor(days/30)+"mo ago";
}

window.openEditModal  = openEditModal;
window.approveReview  = approveReview;
window.updateContact  = updateContact;

/* ---- DEBUG: show visible error if anything fails ---- */
window.addEventListener("error", e => {
  const d = document.getElementById("debugMsg");
  if (d) d.textContent = "JS Error: " + e.message + " (line " + e.lineno + ")";
});
