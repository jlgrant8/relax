  // Helper functions: select first tag s, find all of tag s (nodelist)
  const $ = function(s) {
    return document.querySelector(s)
  };
  const $$ = function(s) {
    return Array.prototype.slice.call(
      document.querySelectorAll(s)
    )
  };


// Day changes, keeping track of tasks and day and changing settings based on time of day
(function() {
  
  // ----- Saved data -----
  const defaults = { day: '', tasks: [], dayStart: 6, nightStart: 18 };
  let data = load();

  function load() {
    try {
      // Start with the defaults, then put anything saved on top
      return { ...defaults, ...JSON.parse(localStorage.getItem('settle')) };
    } catch (e) {
      return { ...defaults };
    }
  }

  // When saving new information - data - to storage
  function save() {
    try {
      localStorage.setItem('settle', JSON.stringify(data));
    } catch (e) {}
  }

  // ----- Time -----
  let isNight;
  let lastShown;

  // The "app day" changes at 6am instead of midnight
  function getAppDay() {
    const d = new Date();
    d.setHours(d.getHours() - data.dayStart);
    return d.toLocaleDateString('en-GB');
  }

  // Runs once each new day
  function startNewDay() {
    data.tasks.forEach(task => {
      if (task.where === 'today') {
        task.where = 'general';
        task.tag = task.done ? 'completed' : 'not completed';
      } else if (task.where === 'tomorrow') {
        task.where = 'today';
      }
      task.done = false; // unticks everything, including routines
    });
    data.day = getAppDay();
    save();
  }

  function update() {
    if (data.day !== getAppDay()) startNewDay();

    const hour = new Date().getHours();
    isNight = hour >= data.nightStart || hour < data.dayStart;

    // Only redraw if the day or morning/evening has changed
    const now = data.day + isNight;
    if (now === lastShown) return;
    lastShown = now;

    $('#date').textContent = new Date().toLocaleDateString('en-GB',
      { weekday: 'long', day: 'numeric', month: 'long' });
    $('#greeting').textContent = isNight ? 'Evening' : 'Morning';

    updateImages();
    showTasks();
    // also call functions that show tasks and discoveries
  }

  update();                   // when the app opens
  setInterval(update, 60000); // then once a minute
  document.addEventListener('visibilitychange', update); // when user comes back to the app







  // To use layer for changing tasks
  function addTask(text, where) {
    data.tasks.push({ id: Date.now(), text: text, where: where, done: false });
    save();
  }

  function setDone(id, done) {
    data.tasks.find(task => task.id === id).done = done;
    save();
  }

  function getTasks(where) {
    return data.tasks.filter(task => task.where === where);
  }






// ===============================================================
// SHOWING TASKS ON HOMEPAGE - UPDATING USER DATA WHEN COMPLETED    
// ===============================================================

  function showList(where) {
    const list = document.querySelector('#list-' + where);
    list.innerHTML = ''; // empty it first

    getTasks(where).forEach(task => {
      const label = document.createElement('label');
      label.className = 'item';
      label.innerHTML = '<input type="checkbox"><span><b></b><small></small></span>';

      // textContent shows what the user typed as plain text
      label.querySelector('b').textContent = task.text;
      label.querySelector('small').textContent = task.note || '';

      const box = label.querySelector('input');
      box.checked = task.done; // tick it if it was already done
      box.addEventListener('change', () => setDone(task.id, box.checked));

      list.appendChild(label);
    });
  }

  function showTasks() {
    showList('morning');
    showList('evening');
    showList('today');
  }


























  // Settings - for when the users chooses a new time for the day start
  data.dayStart = Number(chosenHour);
  data.day = getAppDay(); // new line
  save();
  update();

});



