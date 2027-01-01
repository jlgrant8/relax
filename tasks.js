const $ = (selector) => document.querySelector(selector);

const STORAGE_KEY = 'settle';
// Each name needs a matching <div id="name-tasks"> in the HTML
const SECTIONS = ['today', 'tomorrow', 'general', 'morning', 'evening'];

const dateKey = (date) => date.toLocaleDateString('en-GB');

$('#date').textContent = new Date().toLocaleDateString('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
});

/* ---------- Storage ---------- */

function load() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (e) {
    console.warn('Could not read saved tasks', e);
  }

  const data = { day: saved?.day ?? dateKey(new Date()), lists: {} };
  SECTIONS.forEach((name) => (data.lists[name] = saved?.lists?.[name] ?? []));

  rollOver(data);
  return data;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Could not save tasks', e);
  }
}

// Runs when the saved data is from an earlier day
function rollOver(data) {
  const now = new Date();
  const today = dateKey(now);
  if (data.day === today) return;

  now.setDate(now.getDate() - 1);
  const wasYesterday = data.day === dateKey(now);
  const lists = data.lists;

  lists.general.push(...lists.today);

  if (wasYesterday) {
    lists.today = lists.tomorrow;
  } else {
    // "Tomorrow" has also passed, so keep those tasks in General
    lists.general.push(...lists.tomorrow);
    lists.today = [];
  }
  lists.tomorrow = [];

  // Routines stay, but get unticked for the new day
  [...lists.morning, ...lists.evening].forEach((task) => (task.done = false));

  data.day = today;
}

const data = load();
save();

/* ---------- Display ---------- */

function createTaskElement(task = { title: '', note: '', done: false }) {
  const label = document.createElement('label');
  label.className = 'item';
  label.innerHTML = `
    <span>
      <b data-placeholder="Task name"></b>
      <small data-placeholder="Details"></small>
    </span>
    <button type="button" class="delete-task" aria-label="Delete task" hidden>✕</button>
  `;

  // textContent means typed text is never treated as HTML
  label.querySelector('b').textContent = task.title;
  label.querySelector('small').textContent = task.note;
  return label;
}

function setEditing(section, editing) {
  section.classList.toggle('editing', editing);
  section.querySelector('.edit-tasks').textContent = editing ? 'Save' : 'Edit tasks';

  section.querySelectorAll('.item').forEach((item) => {
    item.querySelectorAll('b, small').forEach((el) => (el.contentEditable = editing));
    item.querySelector('.done').disabled = editing;
    item.querySelector('.delete-task').hidden = !editing;
  });
}

// Copy what is on screen into data, then store it
function saveSection(section, name) {
  section.querySelectorAll('.item').forEach((item) => {
    const empty = !item.querySelector('b').textContent.trim() &&
                  !item.querySelector('small').textContent.trim();
    if (empty) item.remove();
  });

  data.lists[name] = [...section.querySelectorAll('.item')].map((item) => ({
    title: item.querySelector('b').textContent.trim(),
    note: item.querySelector('small').textContent.trim(),
    done: item.querySelector('.done').checked
  }));

  save();
}

/* ---------- Set up each section ---------- */

SECTIONS.forEach((name) => {
  const section = $(`#${name}-tasks`);
  if (!section) return;

  const addButton = section.querySelector('.add-task');
  data.lists[name].forEach((task) => addButton.before(createTaskElement(task)));

  section.addEventListener('click', (event) => {
    const editing = section.classList.contains('editing');

    if (event.target.closest('.edit-tasks')) {
      if (editing) saveSection(section, name);
      setEditing(section, !editing);
    } else if (event.target.closest('.add-task')) {
      const item = createTaskElement();
      addButton.before(item);
      setEditing(section, true);
      item.querySelector('b').focus();
    } else if (event.target.closest('.delete-task')) {
      event.preventDefault();
      event.target.closest('.item').remove();
    } else if (editing && event.target.closest('.item')) {
      event.preventDefault(); // stop the label ticking the box while typing
    }
  });

  section.addEventListener('change', (event) => {
    if (event.target.matches('.done')) saveSection(section, name);
  });
});