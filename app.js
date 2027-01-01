// =======================================================================
// JS FOR HOMEPAGE, TASK MANAGEMENT PAGE AND TASK/TIME MANAGEMENT CHANGES
// =======================================================================







(function() {



    // Helper functions: select first tag s, find all of tag s (nodelist)
  const $ = function(s) {
    return document.querySelector(s)
  };
  const $$ = function(s) {
    return Array.prototype.slice.call(
      document.querySelectorAll(s)
    )
  };
  // ===============================================================
  // TIME CHANGES - KEEPING TRACK OF TASKS, DAILY CHANGE, SETTINGS 
  // ===============================================================
  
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

  // Runs once each new day - moving tasks from homepage to general and tomorrow to today, unticks, changes the day in data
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

  // Runs to update based on day/time - starts new day if new day, updates image if evening and refreshes tasks
  // Because startNewDay() moves taks in the data, refresh() implements it in the homepage/task management page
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
    $('#greeting').textContent = isNight ? 'Good Evening' : 'Good Morning';

    // updateImages();
    refresh()   // updating tasks on homepage and task management - only runs if now !== lastshown aka. the day has changed - move fresh to under start new day line?

    // also call functions that show tasks and discoveries
  }




  // ===============================================================
  // EDITING, ADDING AND MOVING TASKS IN TASK MANAGEMENT   
  // ===============================================================

  const sections = ['morning', 'evening', 'today', 'tomorrow', 'general'];
  const moves = {
    today: ['tomorrow', 'general'],
    tomorrow: ['today', 'general'],
    general: ['today', 'tomorrow']
  };
  const editing = {}; // remembers which sections are being edited

  function refresh() {
    sections.forEach(showSection); // management page
    showTasks();                   // homepage
  }

  function showSection(where) {
    const section = document.querySelector('#' + where + '-tasks');
    if (!section) return;

    // Show save button if in editing or if the task is new (from add task)
    const needsSave = editing[where] || getTasks(where).some(task => task.isNew);
    section.querySelector('.edit-task').textContent = needsSave ? 'Save' : 'Edit tasks';

    const list = section.querySelector('.task-list');
    list.innerHTML = '';

    getTasks(where).forEach(task => {
      list.appendChild(editing[where] || task.isNew ? editRow(task) : viewRow(task));
    });
  }




















  // A task when you're just looking at it
  function viewRow(task) {
    const row = document.createElement('div');
    row.className = 'item';
    row.innerHTML = '<span><b></b><small></small><small></small></span>';
    const [note, tag] = row.querySelectorAll('small');
    row.querySelector('b').textContent = task.text;
    note.textContent = task.note || '';
    tag.textContent = task.where === 'general' ? task.tag || '' : '';
    return row;
  }

  // A task while editing
  function editRow(task) {
    const row = document.createElement('div');
    row.className = 'item';
    row.innerHTML = `
      <span>
        <input class="edit-text" placeholder="Task">
        <input class="edit-note" placeholder="Note (optional)">
        <span class="moves"></span>
      </span>
      <button class="remove">✕</button>`;

    const text = row.querySelector('.edit-text');
    const note = row.querySelector('.edit-note');
    text.value = task.text;
    note.value = task.note || '';

    // Store what's typed straight away, so nothing gets lost
    row.addEventListener('input', () => {
      task.text = text.value;
      task.note = note.value;
      save();
      showTasks();
    });

    (moves[task.where] || []).forEach(place => {
      const button = document.createElement('button');
      button.textContent = 'Move to ' + place;
      button.addEventListener('click', () => {
        task.where = place;
        task.done = false;
        delete task.tag;
        save();
        refresh();
      });
      row.querySelector('.moves').appendChild(button);
    });

    row.querySelector('.remove').addEventListener('click', () => {
      data.tasks = data.tasks.filter(t => t.id !== task.id);
      save();
      refresh();
    });

    return row;
  }

  // Make the Edit/Save and Add buttons work
  sections.forEach(where => {
    const section = document.querySelector('#' + where + '-tasks');
    if (!section) return;

    section.querySelector('.edit-task').addEventListener('click', () => {
      const needsSave = editing[where] || getTasks(where).some(task => task.isNew);

      if (needsSave) {
        // on Save, throw away any blank tasks
        getTasks(where).forEach(task => delete task.isNew);
        data.tasks = data.tasks.filter(t => t.where !== where || t.text.trim() !== '');
        save();
      }
      editing[where] = !needsSave;
      refresh();
    });






    section.querySelector('.add-task').addEventListener('click', () => {
      addTask('', where);
      data.tasks[data.tasks.length - 1].isNew = true; // the one just added
      save();
      refresh();
    });
  });

  // Add a task
  function addTask(text, where) {
    data.tasks.push({ id: Date.now(), text: text, where: where, done: false });
    save();
  }

  // Set task as completed or not
  function setDone(id, done) {
    data.tasks.find(task => task.id === id).done = done;
    save();
  }

  // Get tasks for the section requested
  function getTasks(where) {
    return data.tasks.filter(task => task.where === where);
  }





  // ===============================================================
  // SHOWING TASKS ON HOMEPAGE - UPDATING USER DATA WHEN COMPLETED    
  // ===============================================================

  function showList(where) {
    const list = document.querySelector('#list-' + where);
    if (!list) return;
    list.innerHTML = ''; // empty it first

    const tasks = getTasks(where);
    list.replaceChildren(); // clears old items before re-rendering
    // console.log('tasks:', tasks, 'length:', tasks?.length);

    // If no tasks, provide a reference to task management page
    if (tasks.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';

      const small = document.createElement('small');
      small.textContent = 'To add a task, go to Task Management.';

      empty.appendChild(small);
      list.appendChild(empty);
    } else {

      // If tasks, add them to the homepage
      tasks.forEach(task => {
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














    // // Remove if the stuff above works OK
    // getTasks(where).forEach(task => {
    //   const label = document.createElement('label');
    //   label.className = 'item';
    //   label.innerHTML = '<input type="checkbox"><span><b></b><small></small></span>';

    //   // textContent shows what the user typed as plain text
    //   label.querySelector('b').textContent = task.text;
    //   label.querySelector('small').textContent = task.note || '';

    //   const box = label.querySelector('input');
    //   box.checked = task.done; // tick it if it was already done
    //   box.addEventListener('change', () => setDone(task.id, box.checked));

    //   list.appendChild(label);
    // });
  }





















  function showTasks() {
    showList('morning');
    showList('evening');
    showList('today');
  }





  // ===============================================================
  // HOMEPAGE IMAGE AND COLOUR SCHEME UPDATE
  // ===============================================================


















































  // ===============================================================
  // DAILY DISCOVERY UPDATES
  // ===============================================================



































  // ===============================================================
  // SWITCH BETWEEN PAGES AND TABS - UPDATE NAVIGATION
  // ===============================================================






  // ===============================================================
  // SETTINGS
  // ===============================================================



  // // Settings - for when the users chooses a new time for the day start
  // data.dayStart = Number(chosenHour);
  // data.day = getAppDay(); // new line
  // save();
  // update();




  // Render or whatever
  update();                   // when the app opens
  setInterval(update, 60000); // then once a minute
  document.addEventListener('visibilitychange', update); // when user comes back to the app


})();
















