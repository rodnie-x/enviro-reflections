// ===== CONFIG: replace with your Supabase project values =====
const SUPABASE_URL = 'https://wlqtuxniownafjkmvltp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndscXR1eG5pb3duYWZqa212bHRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzODA5NjMsImV4cCI6MjExMTk1Njk2M30.ViP1FhOXIEGfQ4kJGcFXMy2alinEN2rlW564g0LTG_Y';
const OWNER_EMAILS = ['shekinahleid@gmail.com', 'shekishekileilei@gmail.com'];

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentUser = null; // { email, role, remember }

// ---------- Loader ----------
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader').classList.add('hidden'), 1800);
});

// ---------- Auth flow ----------
function isOwner(email) { return OWNER_EMAILS.includes(email.toLowerCase()); }

function showAuth() {
  document.getElementById('authModal').classList.remove('hidden');
}
function hideAuth() {
  document.getElementById('authModal').classList.add('hidden');
}

document.getElementById('emailInput').addEventListener('input', (e) => {
  const email = e.target.value.trim().toLowerCase();
  const wrap = document.getElementById('ownerPassWrap');
  if (OWNER_EMAILS.includes(email)) wrap.classList.remove('hidden');
  else wrap.classList.add('hidden');
});

document.getElementById('loginBtn').addEventListener('click', async () => {
  const email = document.getElementById('emailInput').value.trim().toLowerCase();
  const remember = document.getElementById('rememberEmail').checked;
  const msg = document.getElementById('authMsg');
  if (!email) { msg.textContent = 'Please enter an email.'; return; }

  if (isOwner(email)) {
    const pass = document.getElementById('passInput').value;
    if (!pass) { msg.textContent = 'Owner password required.'; return; }
    const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
    if (error) {
      // try signup
      const { data: s, error: se } = await sb.auth.signUp({ email, password: pass });
      if (se) { msg.textContent = se.message; return; }
      currentUser = { email, role: 'owner', remember };
    } else {
      currentUser = { email, role: 'owner', remember };
    }
  } else {
    // guest: anonymous auth
    const { data, error } = await sb.auth.signInAnonymously();
    if (error) { msg.textContent = error.message; return; }
    currentUser = { email, role: 'guest', remember };
  }

  // upsert profile
  await sb.from('profiles').upsert({
    id: (await sb.auth.getUser()).data.user.id,
    email: currentUser.email,
    role: currentUser.role,
    remember_email: remember,
  });

  // record visit
  await sb.from('visitors').insert({ email: currentUser.email });

  if (remember) localStorage.setItem('rememberedEmail', email);
  else localStorage.removeItem('rememberedEmail');

  hideAuth();
  bootApp();
});

// ---------- Boot ----------
async function bootApp() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) { showAuth(); return; }

  // determine role from profiles
  const { data: prof } = await sb.from('profiles').select('*').eq('id', user.id).single();
  const email = prof?.email || (isOwner(user.email) ? user.email : (localStorage.getItem('rememberedEmail') || ''));
  currentUser = { email, role: prof?.role || (isOwner(email) ? 'owner' : 'guest'), remember: !!prof?.remember_email };

  document.getElementById('userChip').textContent = `${currentUser.email} (${currentUser.role})`;

  if (currentUser.role === 'owner') {
    document.getElementById('ownerPanel').classList.remove('hidden');
    loadVisitors();
  }
  loadReflections();
}

// auto-login remembered
(async () => {
  const remembered = localStorage.getItem('rememberedEmail');
  if (remembered) {
    document.getElementById('emailInput').value = remembered;
    document.getElementById('rememberEmail').checked = true;
    if (isOwner(remembered)) document.getElementById('ownerPassWrap').classList.remove('hidden');
  }
  // if already has session, boot
  const { data: { session } } = await sb.auth.getSession();
  if (session) { bootApp(); }
  else { showAuth(); }
})();

// ---------- Reflections ----------
async function loadReflections() {
  const { data, error } = await sb.from('reflections').select('*').order('created_at', { ascending: false });
  if (error) { console.error(error); return; }
  const container = document.getElementById('reflections');
  container.innerHTML = '';
  for (const r of data || []) {
    const div = document.createElement('div');
    div.className = 'reflection';
    div.innerHTML = `
      <h3>${escapeHtml(r.title)}</h3>
      ${r.tags ? `<div class="tags">🏷️ ${escapeHtml(r.tags)}</div>` : ''}
      <p>${escapeHtml(r.content)}</p>
      ${r.show_thumbnail && r.thumbnail_url ? `<img class="thumb" src="${r.thumbnail_url}" alt="thumbnail"/>` : ''}
      ${r.link_url ? `<a class="link" href="${r.link_url}" target="_blank" rel="noopener">🔗 Link</a><br/>` : ''}
      ${r.file_url ? `<a class="filelink" href="${r.file_url}" target="_blank">📎 Attachment</a>` : ''}
      ${currentUser && currentUser.role === 'owner' ? `<div class="owner-actions"><button class="btn" onclick="deleteReflection('${r.id}')">🗑️ Delete</button></div>` : ''}
      <div class="reactions" id="reactions-${r.id}"></div>
      <div class="comment-form">
        <input id="cinput-${r.id}" placeholder="Add a comment..." />
        <button class="btn primary" onclick="addComment('${r.id}')">Post</button>
      </div>
      <div class="comments" id="comments-${r.id}"></div>
    `;
    container.appendChild(div);
    loadReactions(r.id);
    loadComments(r.id);
  }
}

function escapeHtml(s){ return (s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

async function addComment(rid) {
  const input = document.getElementById(`cinput-${rid}`);
  const text = input.value.trim();
  if (!text) return;
  await sb.from('comments').insert({ reflection_id: rid, author_email: currentUser.email, content: text });
  input.value = '';
  loadComments(rid);
}

async function loadComments(rid) {
  const { data } = await sb.from('comments').select('*').eq('reflection_id', rid).order('created_at');
  const el = document.getElementById(`comments-${rid}`);
  el.innerHTML = (data||[]).map(c => `<div class="comment"><span class="author">${escapeHtml(c.author_email)}</span><br/>${escapeHtml(c.content)}</div>`).join('');
}

// Reaction: customizable emoji per guest
async function loadReactions(rid) {
  const { data } = await sb.from('reactions').select('*').eq('reflection_id', rid);
  const el = document.getElementById(`reactions-${rid}`);
  // aggregate
  const counts = {};
  (data||[]).forEach(r => { counts[r.emoji] = (counts[r.emoji]||0)+1; });
  let html = '';
  for (const [emoji, n] of Object.entries(counts)) {
    html += `<button class="reaction-btn" onclick="react('${rid}','${emoji}')">${emoji} ${n}</button>`;
  }
  // customizable: prompt new emoji
  html += `<button class="reaction-btn" onclick="customReact('${rid}')">➕ React</button>`;
  el.innerHTML = html;
}

async function react(rid, emoji) {
  await sb.from('reactions').insert({ reflection_id: rid, author_email: currentUser.email, emoji });
  loadReactions(rid);
}
async function customReact(rid) {
  const emoji = prompt('Enter an emoji for your reaction:');
  if (!emoji) return;
  await react(rid, emoji);
}

// ---------- Owner: add reflection ----------
document.getElementById('addRefBtn').addEventListener('click', async () => {
  const title = document.getElementById('refTitle').value.trim();
  const content = document.getElementById('refContent').value.trim();
  const link = document.getElementById('refLink').value.trim();
  const showThumb = document.getElementById('showThumb').checked;
  const thumbFile = document.getElementById('refThumb').files[0];
  const attachFile = document.getElementById('refFile').files[0];
  const msg = document.getElementById('addMsg');
  if (!title || !content) { msg.textContent = 'Title and content required.'; return; }

  let thumbnail_url = null, file_url = null;
  if (thumbFile) {
    const path = `thumbs/${Date.now()}_${thumbFile.name}`;
    const { error } = await sb.storage.from('reflections').upload(path, thumbFile);
    if (!error) {
      const { data } = sb.storage.from('reflections').getPublicUrl(path);
      thumbnail_url = data.publicUrl;
    }
  }
  if (attachFile) {
    const path = `files/${Date.now()}_${attachFile.name}`;
    const { error } = await sb.storage.from('reflections').upload(path, attachFile);
    if (!error) {
      const { data } = sb.storage.from('reflections').getPublicUrl(path);
      file_url = data.publicUrl;
    }
  }

  const tags = document.getElementById('refTags').value.trim();
  // ...
  const { error } = await sb.from('reflections').insert({
    title, content, link_url: link || null, thumbnail_url, file_url, show_thumbnail: showThumb,
    created_by: currentUser.email, tags: tags || null,
  });
  if (error) { msg.textContent = error.message; return; }
  msg.textContent = 'Published! 🎉';
  document.getElementById('refTitle').value = '';
  document.getElementById('refContent').value = '';
  document.getElementById('refTags').value = '';
  document.getElementById('refThumb').value = '';
  document.getElementById('refFile').value = '';
  loadReflections();
});

// ---------- Delete reflection (owner) ----------
async function deleteReflection(rid) {
  if (!confirm('Delete this reflection?')) return;
  await sb.from('reflections').delete().eq('id', rid);
  loadReflections();
}

// ---------- Export PDF ----------
function exportPDF() {
  window.print();
}
async function loadVisitors() {
  const { data } = await sb.from('visitors').select('*').order('visited_at', { ascending: false }).limit(100);
  const el = document.getElementById('visitorList');
  el.innerHTML = (data||[]).map(v => `<li>${escapeHtml(v.email)} — ${new Date(v.visited_at).toLocaleString()}</li>`).join('');
}
