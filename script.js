const STORAGE_KEY = 'certvault_achievements_v1';

// Seed data so a fresh GitHub clone looks populated right away
const SEED_DATA = [
  {
    id: 'seed-1',
    title: 'Full-Stack Web Engineering Bootcamp',
    category: 'Workshop',
    issuer: 'Campus Tech Club',
    date: '2026-11-18',
    credentialId: 'CTC-2026-042',
    verifyUrl: '',
    skills: ['HTML', 'CSS', 'JavaScript', 'Git'],
    highlight: 'Built and deployed a responsive web application from scratch with automated deployment workflows.',
    image: ''
  },
  {
    id: 'seed-2',
    title: '24-Hour Smart Campus Hackathon',
    category: 'Hackathon',
    issuer: 'InnovateX',
    date: '2026-10-09',
    credentialId: 'INVX-TOP5',
    verifyUrl: '',
    skills: ['Python', 'APIs', 'Problem Solving', 'Teamwork'],
    highlight: 'Collaborated in a team of 4 to ship a working prototype under 24 hours and reached the finals.',
    image: ''
  }
];

let achievements = loadData();
let activeFilter = 'All';
let searchQuery = '';
let currentImageData = '';
let activePostItem = null;
let activeTone = 'professional';
let hookIndex = 0;

// DOM References
const cardsGrid = document.getElementById('cardsGrid');
const emptyState = document.getElementById('emptyState');
const entryModal = document.getElementById('entryModal');
const entryForm = document.getElementById('entryForm');
const linkedinModal = document.getElementById('linkedinModal');
const generatedPost = document.getElementById('generatedPost');
const charCount = document.getElementById('charCount');
const toast = document.getElementById('toast');

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return [...SEED_DATA];
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
  return [...SEED_DATA];
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(achievements));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function updateStats() {
  document.getElementById('statTotal').textContent = achievements.length;
  document.getElementById('statCerts').textContent = achievements.filter(a => a.category === 'Certification').length;
  document.getElementById('statHacks').textContent = achievements.filter(a => a.category === 'Hackathon').length;
  document.getElementById('statWorkshops').textContent = achievements.filter(a => a.category === 'Workshop').length;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function renderCards() {
  updateStats();

  const filtered = achievements
    .filter(item => activeFilter === 'All' || item.category === activeFilter)
    .filter(item => {
      if (!searchQuery) return true;
      const haystack = `${item.title} ${item.issuer} ${item.skills.join(' ')} ${item.highlight}`.toLowerCase();
      return haystack.includes(searchQuery);
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  if (filtered.length === 0) {
    cardsGrid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  cardsGrid.innerHTML = filtered.map(item => `
    <article class="card">
      ${item.image ? `<img class="card-banner" src="${item.image}" alt="${escapeHtml(item.title)}" />` : ''}
      <div class="card-body">
        <div class="card-top">
          <span class="cat-pill cat-${escapeHtml(item.category)}">${escapeHtml(item.category)}</span>
          <span class="card-date">${formatDate(item.date)}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="card-issuer">Issued by ${escapeHtml(item.issuer)}${item.credentialId ? ` • ID: ${escapeHtml(item.credentialId)}` : ''}</div>
        ${item.highlight ? `<p class="card-highlight">${escapeHtml(item.highlight)}</p>` : ''}
        <div class="tags">
          ${item.skills.map(s => `<span class="tag">#${escapeHtml(s)}</span>`).join('')}
        </div>
      </div>
      <div class="card-footer">
        <button class="btn btn-primary btn-xs" onclick="openLinkedInModal('${item.id}')">Generate Post</button>
        <div style="display:flex; gap:0.4rem;">
          ${item.verifyUrl ? `<a class="btn btn-ghost btn-xs" href="${escapeHtml(item.verifyUrl)}" target="_blank" rel="noopener">Verify ↗</a>` : ''}
          <button class="btn btn-ghost btn-xs" onclick="editItem('${item.id}')">Edit</button>
          <button class="btn btn-ghost btn-xs btn-danger" onclick="deleteItem('${item.id}')">Delete</button>
        </div>
      </div>
    </article>
  `).join('');
}

// Entry Modal Handling
document.getElementById('openModalBtn').addEventListener('click', () => {
  entryForm.reset();
  document.getElementById('editId').value = '';
  document.getElementById('modalTitle').textContent = 'Log New Achievement';
  document.getElementById('date').valueAsDate = new Date();
  currentImageData = '';
  document.getElementById('imagePreviewWrap').classList.add('hidden');
  entryModal.classList.remove('hidden');
});

function closeEntryModal() {
  entryModal.classList.add('hidden');
}

document.getElementById('closeEntryModal').addEventListener('click', closeEntryModal);
document.getElementById('cancelEntryBtn').addEventListener('click', closeEntryModal);

document.getElementById('certImage').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    currentImageData = reader.result;
    document.getElementById('imagePreview').src = currentImageData;
    document.getElementById('imagePreviewWrap').classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});

document.getElementById('removeImgBtn').addEventListener('click', () => {
  currentImageData = '';
  document.getElementById('certImage').value = '';
  document.getElementById('imagePreviewWrap').classList.add('hidden');
});

entryForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('editId').value;
  const skillsRaw = document.getElementById('skills').value;

  const record = {
    id: editId || 'ach-' + Date.now(),
    title: document.getElementById('title').value.trim(),
    category: document.getElementById('category').value,
    issuer: document.getElementById('issuer').value.trim(),
    date: document.getElementById('date').value,
    credentialId: document.getElementById('credentialId').value.trim(),
    verifyUrl: document.getElementById('verifyUrl').value.trim(),
    skills: skillsRaw ? skillsRaw.split(',').map(s => s.trim()).filter(Boolean) : [],
    highlight: document.getElementById('highlight').value.trim(),
    image: currentImageData
  };

  if (editId) {
    const idx = achievements.findIndex(a => a.id === editId);
    if (idx !== -1) achievements[idx] = record;
    showToast('Achievement updated');
  } else {
    achievements.push(record);
    showToast('Achievement logged!');
  }

  saveData();
  renderCards();
  closeEntryModal();
});

window.editItem = (id) => {
  const item = achievements.find(a => a.id === id);
  if (!item) return;

  document.getElementById('editId').value = item.id;
  document.getElementById('modalTitle').textContent = 'Edit Achievement';
  document.getElementById('title').value = item.title;
  document.getElementById('category').value = item.category;
  document.getElementById('issuer').value = item.issuer;
  document.getElementById('date').value = item.date;
  document.getElementById('credentialId').value = item.credentialId || '';
  document.getElementById('verifyUrl').value = item.verifyUrl || '';
  document.getElementById('skills').value = item.skills.join(', ');
  document.getElementById('highlight').value = item.highlight || '';

  currentImageData = item.image || '';
  if (currentImageData) {
    document.getElementById('imagePreview').src = currentImageData;
    document.getElementById('imagePreviewWrap').classList.remove('hidden');
  } else {
    document.getElementById('imagePreviewWrap').classList.add('hidden');
  }

  entryModal.classList.remove('hidden');
};

window.deleteItem = (id) => {
  if (!confirm('Delete this achievement?')) return;
  achievements = achievements.filter(a => a.id !== id);
  saveData();
  renderCards();
  showToast('Achievement deleted');
};

// Search & Filter
document.getElementById('searchInput').addEventListener('input', (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderCards();
});

document.getElementById('filterGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = btn.dataset.filter;
  renderCards();
});

// Export / Import JSON
document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(achievements, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `certvault-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('JSON backup exported');
});

document.getElementById('importInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed)) throw new Error('Invalid format');
      achievements = parsed;
      saveData();
      renderCards();
      showToast('Backup imported successfully');
    } catch {
      showToast('Invalid JSON file');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// LinkedIn Post Generator
const HOOKS = {
  professional: [
    'Pleased to share a new milestone in my learning journey.',
    'Excited to announce that I have completed another step forward in my technical growth.',
    'Glad to add a new credential to my portfolio.'
  ],
  story: [
    'Every small build teaches something a textbook never could.',
    'A few days ago, I challenged myself to step out of my comfort zone—and it paid off.',
    'Hands-on learning always hits differently.'
  ],
  concise: [
    'New milestone unlocked.',
    'Another step forward.',
    'Shipped, learned, and certified.'
  ]
};

function buildLinkedInPost(item, tone, idx) {
  const hooks = HOOKS[tone] || HOOKS.professional;
  const hook = hooks[idx % hooks.length];
  const hashtags = [
    ...item.skills.slice(0, 5).map(s => '#' + s.replace(/[^a-zA-Z0-9]/g, '')),
    `#${item.category}`,
    '#ContinuousLearning',
    '#Tech'
  ].filter((v, i, a) => v.length > 1 && a.indexOf(v) === i).join(' ');

  const verifyLine = item.verifyUrl ? `\nCredential link: ${item.verifyUrl}` : '';
  const idLine = item.credentialId ? ` (Credential ID: ${item.credentialId})` : '';
  const takeaway = item.highlight ? `\n\nKey takeaway: ${item.highlight}` : '';

  if (tone === 'concise') {
    return `${hook}\n\n${item.title} — ${item.issuer}${idLine}\nCategory: ${item.category} | ${formatDate(item.date)}${item.highlight ? `\n\n${item.highlight}` : ''}${verifyLine}\n\n${hashtags}`;
  }

  if (tone === 'story') {
    return `${hook}\n\nI recently completed "${item.title}" organized by ${item.issuer} on ${formatDate(item.date)}.${takeaway}\n\nWhat stood out most was getting to apply ${item.skills.length ? item.skills.join(', ') : 'new concepts'} in a practical setting. Grateful to everyone who helped make this experience worthwhile.${verifyLine}\n\nOn to the next challenge.\n\n${hashtags}`;
  }

  return `${hook}\n\nI am happy to share that I have earned "${item.title}" (${item.category}) from ${item.issuer}${idLine} on ${formatDate(item.date)}.${takeaway}\n\nCore areas covered: ${item.skills.length ? item.skills.join(' • ') : 'Hands-on technical development'}.${verifyLine}\n\nLooking forward to applying these skills in upcoming projects.\n\n${hashtags}`;
}

function updateCharCount() {
  charCount.textContent = `${generatedPost.value.length} / 3000 characters`;
}

window.openLinkedInModal = (id) => {
  activePostItem = achievements.find(a => a.id === id);
  if (!activePostItem) return;
  hookIndex = 0;
  generatedPost.value = buildLinkedInPost(activePostItem, activeTone, hookIndex);
  updateCharCount();
  linkedinModal.classList.remove('hidden');
};

document.getElementById('closeLinkedinModal').addEventListener('click', () => {
  linkedinModal.classList.add('hidden');
});

document.querySelectorAll('.tone-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tone-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTone = btn.dataset.tone;
    if (activePostItem) {
      generatedPost.value = buildLinkedInPost(activePostItem, activeTone, hookIndex);
      updateCharCount();
    }
  });
});

document.getElementById('regenerateBtn').addEventListener('click', () => {
  if (!activePostItem) return;
  hookIndex++;
  generatedPost.value = buildLinkedInPost(activePostItem, activeTone, hookIndex);
  updateCharCount();
});

generatedPost.addEventListener('input', updateCharCount);

document.getElementById('copyPostBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(generatedPost.value);
    showToast('LinkedIn post copied to clipboard!');
  } catch {
    generatedPost.select();
    document.execCommand('copy');
    showToast('Copied to clipboard!');
  }
});

// Close modals on backdrop click
document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', () => {
    entryModal.classList.add('hidden');
    linkedinModal.classList.add('hidden');
  });
});

// Initial render
renderCards();
