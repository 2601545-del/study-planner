// Student Study Planner - main script
'use strict';

/* ---------- Data (saved in the browser with localStorage) ---------- */
let tasks = load('sp_tasks');
let schedule = load('sp_schedule');

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch (e) { return []; }
}
function save() {
  try {
    localStorage.setItem('sp_tasks', JSON.stringify(tasks));
    localStorage.setItem('sp_schedule', JSON.stringify(schedule));
  } catch (e) { /* storage not available */ }
}
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* ---------- Navigation: smooth scrolling + mobile menu + active link ---------- */
const nav = document.getElementById('nav');
const menuToggle = document.getElementById('menuToggle');

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

const sections = document.querySelectorAll('main section');
window.addEventListener('scroll', () => {
  let current = 'home';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 100) current = s.id; });
  nav.querySelectorAll('a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});

/* ---------- Study schedule ---------- */
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

document.getElementById('scheduleForm').addEventListener('submit', event => {
  event.preventDefault();
  schedule.push({
    id: uid(),
    day: document.getElementById('schedDay').value,
    time: document.getElementById('schedTime').value,
    subject: document.getElementById('schedSubject').value.trim()
  });
  document.getElementById('schedSubject').value = '';
  render();
});

function renderSchedule() {
  document.getElementById('scheduleGrid').innerHTML = days.map(day => {
    const items = schedule.filter(s => s.day === day).sort((a, b) => a.time.localeCompare(b.time));
    const rows = items.length
      ? items.map(s => `<div class="slot">${s.time} · ${escapeHTML(s.subject)}
          <button class="delete-btn" data-slot="${s.id}" aria-label="Delete">✕</button></div>`).join('')
      : '<div class="slot">Free</div>';
    return `<article class="card"><h3>${day}</h3>${rows}</article>`;
  }).join('');
}

/* ---------- Tasks ---------- */
document.getElementById('taskForm').addEventListener('submit', event => {
  event.preventDefault();
  tasks.push({
    id: uid(),
    name: document.getElementById('taskName').value.trim(),
    subject: document.getElementById('taskSubject').value.trim(),
    due: document.getElementById('taskDue').value,
    done: false
  });
  event.target.reset();
  render();
});

function renderTasks() {
  const now = new Date();
  const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'); // local date, not UTC
  const sorted = [...tasks].sort((a, b) => a.done - b.done || a.due.localeCompare(b.due));
  document.getElementById('taskList').innerHTML = sorted.length
    ? sorted.map(t => {
        const overdue = !t.done && t.due < today;
        return `<li class="${t.done ? 'done' : ''}">
          <input type="checkbox" data-task="${t.id}" ${t.done ? 'checked' : ''} aria-label="Mark done">
          <div class="task-title">${escapeHTML(t.name)}
            <span class="task-meta ${overdue ? 'overdue' : ''}">${escapeHTML(t.subject || 'General')} · Due ${t.due}${overdue ? ' (overdue)' : ''}</span>
          </div>
          <button class="delete-btn" data-deltask="${t.id}" aria-label="Delete task">✕</button>
        </li>`;
      }).join('')
    : '<li class="muted">No tasks yet. Add one above.</li>';
}

/* ---------- Progress ---------- */
function renderProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  document.getElementById('progressFill').style.width = percent + '%';
  document.getElementById('statDone').textContent = done;
  document.getElementById('statLeft').textContent = total - done;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('progressText').textContent =
    total ? percent + '% complete' : 'Add tasks to start tracking.';
}

/* ---------- Event delegation for checkboxes and delete buttons ---------- */
document.addEventListener('change', event => {
  const id = event.target.dataset.task;
  if (id) {
    tasks.find(t => t.id === id).done = event.target.checked;
    render();
  }
});
document.addEventListener('click', event => {
  const { deltask, slot } = event.target.dataset;
  if (deltask) { tasks = tasks.filter(t => t.id !== deltask); render(); }
  if (slot) { schedule = schedule.filter(s => s.id !== slot); render(); }
});

/* ---------- Contact form (demo only: no server) ---------- */
document.getElementById('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  event.target.reset();
  document.getElementById('contactMsg').textContent = 'Thank you! Your message has been noted.';
});

/* ---------- Render everything ---------- */
function render() {
  renderSchedule();
  renderTasks();
  renderProgress();
  save();
}
render();
