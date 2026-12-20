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

/* ---------- Navigation: mobile menu (each page is its own HTML file) ---------- */
const nav = document.getElementById('nav');
const menuToggle = document.getElementById('menuToggle');

menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

/* Small helper: only run page code when that page's element exists */
const $ = id => document.getElementById(id);

/* ---------- Study schedule ---------- */
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

if ($('scheduleForm')) $('scheduleForm').addEventListener('submit', event => {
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
  if (!$('scheduleGrid')) return;
  document.getElementById('scheduleGrid').innerHTML = days.map(day => {
    const items = schedule.filter(s => s.day === day).sort((a, b) => a.time.localeCompare(b.time));
    const rows = items.length
      ? items.map(s => `<div class="slot"><time>${s.time}</time>${escapeHTML(s.subject)}
          <button class="delete-btn" data-slot="${s.id}" aria-label="Delete">×</button></div>`).join('')
      : '<div class="slot free">Free</div>';
    return `<article class="day"><h3>${day.slice(0, 3)} <span>${items.length ? '(' + items.length + ')' : ''}</span></h3>${rows}</article>`;
  }).join('');
}

/* ---------- Tasks ---------- */
if ($('taskForm')) $('taskForm').addEventListener('submit', event => {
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
  if (!$('taskList')) return;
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
          <button class="delete-btn" data-deltask="${t.id}" aria-label="Delete task">×</button>
        </li>`;
      }).join('')
    : '<li class="muted">No tasks yet. Add one above.</li>';
}

/* ---------- Progress ---------- */
function renderProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const set = (id, fn) => { if ($(id)) fn($(id)); };
  set('progressFill', el => el.style.width = percent + '%');
  set('statDone', el => el.textContent = done);
  set('statLeft', el => el.textContent = total - done);
  set('statTotal', el => el.textContent = total);
  set('bigPercent', el => el.innerHTML = percent + '<small>%</small>');
  set('homePercent', el => el.textContent = percent + '%');
  set('progressText', el => el.textContent =
    total ? 'Of your tasks are complete' : 'Add tasks to start tracking');
  set('cheer', el => el.textContent =
    !total ? 'A blank page is the best place to start.'
    : percent === 100 ? 'Everything done. Take the evening off.'
    : percent >= 50 ? 'Past halfway. Keep the momentum.'
    : 'Small steps still count. Keep going.');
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
if ($('contactForm')) $('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  event.target.reset();
  $('contactMsg').textContent = 'Thank you. Your message has been noted.';
});

/* ---------- Render everything ---------- */
function render() {
  renderSchedule();
  renderTasks();
  renderProgress();
  save();
}
render();
