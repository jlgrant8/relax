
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

    // Get date, update date heading on homepage - try other way
    // function getToday() { return new Date().toLocaleDateString('en-GB');}
    // const today = getToday()
    const today = new Date().toLocaleDateString('en-GB');
    $('#date').textContent = new Date().toLocaleDateString(
        'en-GB',
        {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        }
    );


    // Check local storage for today's date
    const mem = {};

    function load() {
        try {
            const r = localStorage.getItem('settle');

            if (r) {
                const d = JSON.parse(r);
                // If d exists and d.day == today
                if (d && d.day === today) return d
            }
        } catch (e) {}

        return mem.d && mem.d.day === today
            ? mem.d
            : {
                day: today,
                done: {}
            }
    }

    function save(d) {
        mem.d = d;

        try {
            localStorage.setItem('settle', JSON.stringify(d))
        } catch (e) {}
    }

    const data = load();


    // Switch to 6pm




  // Select the edit button
  const editButton = $('#edit-routine');

  // Select all the tasks
  const routines = $$('.routine');

  editButton.addEventListener('click', function() {
    console.log('Edit button clicked!');
  });


  console.log(routines);

  // Select the edit button and listen for click
  editButton.addEventListener('click', function() {

      routines.forEach(function(item) {

          // Select the heading and description
          const heading = item.querySelector('b');
          const description = item.querySelector('small');

          // Get their existing text
          const headingText = heading.textContent;
          const descriptionText = description.textContent;

          // Create input fields
          const headingInput = document.createElement('input');
          const descriptionInput = document.createElement('input');

          // Put existing text into the inputs
          headingInput.value = headingText;
          descriptionInput.value = descriptionText;

          // Replace the original text with inputs
          heading.textContent = '';
          description.textContent = '';

          heading.appendChild(headingInput);
          description.appendChild(descriptionInput);

      });

  });





















/*

    // Today's task - make changeable - keep the crossing out part with checkbox
    const items = {
        am: [
            [
                'sun',
                'Go outside for daylight',
                '15–20 minutes within an hour of waking. Cloud still counts.'
            ],
            [
                'br',
                'Breathe for 5 minutes',
                'Ticks itself when you finish a session.'
            ],
            [
                'eat',
                'Eat breakfast with some carbohydrate',
                'Your body reads under-eating as stress.'
            ]
        ],

        pm: [
            [
                'dim',
                'Dim the lights and screens',
                'Warm light only after sunset.'
            ],
            [
                'bath',
                'Warm bath or shower',
                '1–2 hours before bed.'
            ],
            [
                'rel',
                'Slow music or muscle relaxation',
                'Use the Relax tab.'
            ],
            [
                'bed',
                'Aim for your usual bedtime window',
                'Regular beats perfect.'
            ]
        ]
    };

    function render() {
        ['am', 'pm'].forEach(function(k) {

            const box = $('#list-' + k);
            box.innerHTML = '';

            items[k].forEach(function(it) {

                var l = document.createElement('label');

                l.className = 'item' + (
                    data.done[it[0]] ? ' done' : ''
                );

                var c = document.createElement('input');

                c.type = 'checkbox';
                c.checked = !!data.done[it[0]];

                c.onchange = function() {
                    data.done[it[0]] = c.checked;
                    save(data);
                    render()
                };

                var s = document.createElement('span');

                s.innerHTML = '<b></b><small></small>';

                s.firstChild.textContent = it[1];
                s.lastChild.textContent = it[2];

                l.appendChild(c);
                l.appendChild(s);

                box.appendChild(l)
            })
        })
    }

    render();

*/


    // =============================================
    // UPDATING DAY/NIGHT IMAGES, NAV ICONS AND TABS
    // =============================================

    // Check time
    let isNight;
    let day;

    function checkTime() {
        day = new Date()
        const hour = day.getHours();
        const newIsNight = hour >= 18 || hour < 6;

        if (newIsNight !== isNight) {
            isNight = newIsNight;
            updateImages();
        }
    }

    // Background colour from daily image

    // const today = { src: "scenes/day12.jpg", bg: "#35506b" };
    // document.querySelector("#scene img").src = today.src;
    // document.documentElement.style.setProperty("--scene-bg", today.bg);

    function bottomColour(img) {
        const c = document.createElement("canvas");
        const ctx = c.getContext("2d");
        c.width = 1; c.height = 1;
        // draw only the bottom 10% of the image, squashed to one pixel = average colour
        ctx.drawImage(img, 0, img.naturalHeight * 0.9, img.naturalWidth, img.naturalHeight * 0.1, 0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        // darken slightly for a calmer base
        return `rgb(${r * .85 | 0}, ${g * .85 | 0}, ${b * .85 | 0})`;
    }

    // const imgScene = document.querySelector("#scene img");
    // imgScene.crossOrigin = "anonymous";
    // imgScene.onload = () => document.documentElement.style.setProperty("--scene-bg", bottomColour(imgScene));










/*

    // Update scene image and today icons based on time
    const mainImage = $('#scene-image');

    const dayImage = 'images/day.jpg';
    const nightImage = 'images/night.jpg';

    // ---------- Daily scene ----------
    const dayScenes = [
    { file: "images/dawid-zawila--G3rw6Y02D0-unsplash.jpg",     name: "Hillside, Photo by Taneli Lahtinen" },
    { file: "images/day.jpg",    name: "Quiet beach" },
    { file: "images/ivan-rohovchenko-0_CQId4aMt4-unsplash.jpg",   name: "Tundra at dawn" },
    { file: "images/jamie-pilgrim-Hlq6KVyDa9Y-unsplash.jpg",     name: "Misty lake" },
    { file: "images/martin-bennie-dXFbqN4EOEg-unsplash.jpg",   name: "Meadow" },
    { file: "images/toan-chu-YKN_G9L9nMA-unsplash.jpg",   name: "Meadow" },
    { file: "images/taneli-lahtinen-suSwPNTaQ5Q-unsplash.jpg",   name: "Meadow" },
    { file: "images/tomas-malik-9XQzqcAr-3I-unsplash.jpg",   name: "Meadow" },
    { file: "images/v2osk-IHKBF23A_iw-unsplash.jpg",   name: "Meadow" },
    ];

    const nightScenes = [
    { file: "images/alexander-andrews--Bq3TeSBRdE-unsplash.jpg", name: "Woodland Evening" },
    { file: "images/andy-sanchez-gKci_AAMfRQ-unsplash.jpg",    name: "Photo by Andy Sanchez" },
    { file: "images/jake-weirick-Zu6wtAvLWgE-unsplash.jpg",   name: "Tundra at night" },
    { file: "images/johannes-plenio-DKix6Un55mw-unsplash.jpg",     name: "Misty lake night" },
    { file: "images/massimiliano-morosinotto--6hvB84fyYA-unsplash.jpg",   name: "Meadow at night" },
    { file: "images/night.jpg",   name: "Meadow at night" },
    { file: "images/theo-eilertsen-photography-iSq1GgbSuto-unsplash.jpg",   name: "Meadow at night" },
    { file: "images/guille-pozzi-MOAEzls4VEA-unsplash.jpg",   name: "Meadow at night" },
    { file: "images/josh-hild-_TuI8tZHlk4-unsplash.jpg",   name: "Meadow at night" },

    ];

    function getRandomScene(scenes, type) {

        const storageKey = `recent-${type}-scenes`;
        const today = new Date();

        const dateKey = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0')
        ].join('-');

        // Retrieve previous selections
        const history = JSON.parse(localStorage.getItem(storageKey) || '[]');

        // Reuse today's selection if one already exists
        const todaysScene = history.find(item => item.date === dateKey);

        if (todaysScene && scenes.some(scene => scene.file === todaysScene.file)) {
            return todaysScene;
        }

        // Calculate the date two days ago
        const cutoff = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        cutoff.setDate(cutoff.getDate() - 2);

        const cutoffKey = [
            cutoff.getFullYear(),
            String(cutoff.getMonth() + 1).padStart(2, '0'),
            String(cutoff.getDate()).padStart(2, '0')
        ].join('-');

        // Keep selections from the last three calendar days
        const recentHistory = history.filter(item =>
            item.date >= cutoffKey && item.date < dateKey
        );

        // Exclude recently used images
        const availableScenes = scenes.filter(scene =>
            !recentHistory.some(item => item.file === scene.file)
        );

        // If all images have been used, allow a repeat
        const pool = availableScenes.length ? availableScenes : scenes;

        // Select a random scene object
        const selectedScene = pool[
            Math.floor(Math.random() * pool.length)
        ];

        // Save the selected scene
        recentHistory.push({
            date: dateKey,
            file: selectedScene.file,
            name: selectedScene.name
        });

        localStorage.setItem(storageKey, JSON.stringify(recentHistory));

        return selectedScene;
    }


    // Runs only if the time (night or day) has changed
    function updateImages() {

        // Update main image -CHANGE
        mainImage.src = getRandomScene(
            isNight ? nightScenes : dayScenes,
            isNight ? 'night' : 'day'
        );
        
        mainImage.src = isNight ? nightImage : dayImage;

        // Select today's scene
        const today = getRandomScene(
            isNight ? nightScenes : dayScenes,
            isNight ? 'night' : 'day'
        );

        // Update main image
        mainImage.src = today.file;

        // Update scene name
        $('#scene-name').textContent = today.name;

        // Update Today icon
        const todayIcon = $('[data-tab="today"] .nav-icon');
        const isActive = todayIcon.closest('button')
            .getAttribute('aria-selected') === 'true';

        todayIcon.src = isNight
            ? (isActive ? todayIcon.dataset.nightActive : todayIcon.dataset.nightInactive)
            : (isActive ? todayIcon.dataset.dayActive : todayIcon.dataset.dayInactive);

    }

    function updateNavIcons() {

        $$('nav button').forEach((button) => {
            const icon = button.querySelector('.nav-icon');
            if (!icon) return;

            const isActive = button.getAttribute('aria-selected') === 'true';

            if (button.dataset.tab === 'today') {
                icon.src = isNight
                    ? (isActive ? icon.dataset.nightActive : icon.dataset.nightInactive)
                    : (isActive ? icon.dataset.dayActive : icon.dataset.dayInactive);
            } else {
                icon.src = isActive
                    ? icon.dataset.activeIcon
                    : icon.dataset.inactiveIcon;
            }
        });
    }

    // Set up an on click to change tab
    // Switch between tabs, for each button (b)
    $$('nav button').forEach(function(b) {

        b.onclick = function() {

            // Stop any activity in other tabs from continuing    
            stopAll();

            // Update condition of all buttons
            $$('nav button').forEach(function(x) {
                x.setAttribute('aria-selected', x === b);
            });

            ['today', 'breathe', 'relax', 'settings'].forEach(function(t) {
                $('#' + t).hidden = t !== b.dataset.tab
            });

            updateNavIcons();
        }
    });




    // ------------- Triggers -------------

    // Check immediately when page loads
    checkTime();

    // Check every minute
    setInterval(checkTime, 60000);



    // =============================================
    // OTHER STUFF
    // =============================================



    var rm = matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    function buzz(n) {
        try {
            if (navigator.vibrate) navigator.vibrate(n)
        } catch (e) {}
    }

    var wl = null;

    function lock() {
        try {
            if (navigator.wakeLock) {
                navigator.wakeLock.request('screen')
                    .then(function(l) {
                        wl = l
                    })
                    .catch(function() {})
            }
        } catch (e) {}
    }

    function unlock() {
        try {
            if (wl) {
                wl.release();
                wl = null
            }
        } catch (e) {}
    }


    var modes = {

        res: {
            note: 'About 5.5 breaths a minute: in for 4½ seconds, out for 6½. The best-studied pattern for raising heart rate variability.',

            ph: [
                ['Breathe in', 4.5, 1, 25],
                ['Breathe out slowly', 6.5, .55, 0]
            ]
        },

        sigh: {
            note: 'Two quick breaths in through the nose, then one long breath out through the mouth. Fast to settle, good for tense moments.',

            ph: [
                ['Breathe in', 2, .82, 25],
                ['A little more', 1, 1, 25],
                ['Breathe out slowly', 6, .55, 0]
            ]
        }
    };

 
    var mode = 'res',
        mins = 5,
        active = false,
        tm = null,
        tick = null,
        endAt = 0,
        idx = 0;

    var orb = $('#orb'),
        cue = $('#cue'),
        left = $('#left'),
        go = $('#go');

    $('#modeNote').textContent = modes[mode].note;


    $$('#modes .chip').forEach(function(b) {

        b.onclick = function() {

            if (active) return;

            mode = b.dataset.mode;

            $$('#modes .chip').forEach(function(x) {
                x.setAttribute('aria-pressed', x === b)
            });

            $('#modeNote').textContent = modes[mode].note
        }
    });


    $$('#mins .chip').forEach(function(b) {

        b.onclick = function() {

            if (active) return;

            mins = +b.dataset.m;

            $$('#mins .chip').forEach(function(x) {
                x.setAttribute('aria-pressed', x === b)
            })
        }
    });

    // Breathe Orb inflation
    function setOrb(s, secs) {

        orb.style.transitionDuration = secs + 's';

        if (rm) {
            orb.style.opacity = .35 + s * .6
        } else {
            orb.style.transform = 'scale(' + s + ')'
        }
    }

    function resetOrb() {

        orb.style.transitionDuration = '0s';
        orb.style.transform = 'scale(.55)';
        orb.style.opacity = rm ? .55 : .9
    }


    function step() {

        if (!active) return;

        var P = modes[mode].ph;

        if (idx % P.length === 0 && Date.now() >= endAt) {
            return finish()
        }

        var p = P[idx % P.length];

        cue.textContent = p[0];

        setOrb(p[2], p[1]);

        if (p[3]) buzz(p[3]);

        idx++;

        tm = setTimeout(step, p[1] * 1000)
    }


    function upd() {

        var s = Math.max(
            0,
            Math.round((endAt - Date.now()) / 1000)
        );

        left.textContent =
            Math.floor(s / 60) +
            ':' +
            String(s % 60).padStart(2, '0') +
            ' left'
    }


    function start() {

        active = true;
        idx = 0;

        endAt = Date.now() + mins * 60000;

        go.textContent = 'Stop';

        resetOrb();
        lock();
        upd();

        tick = setInterval(upd, 1000);

        setTimeout(function() {
            if (active) step()
        }, 60)
    }

    // Stop all activity
    function stopAll() {

        active = false;

        clearTimeout(tm);
        clearInterval(tick);

        unlock();
        rstop();

        go.textContent = 'Start';

        left.textContent = '';
        cue.textContent = 'Ready when you are';

        resetOrb()
    }


    function finish() {

        var full = mins >= 5;

        stopAll();

        cue.textContent = 'Well done';
        left.textContent = 'Notice how your body feels.';

        buzz([40, 60, 40]);

        if (full) {

            data = load();

            data.done.br = true;

            save(data);
            render()
        }
    }


    go.onclick = function() {
        active ? stopAll() : start()
    };


    var groups = [
        'Hands: make gentle fists',
        'Arms: bend elbows, tighten biceps',
        'Shoulders: lift toward your ears',
        'Face: scrunch eyes and jaw softly',
        'Chest and back: draw shoulder blades together',
        'Stomach: tighten gently',
        'Legs: press thighs together and tighten',
        'Feet: curl toes down'
    ];


    var rt = null,
        rOn = false,
        rgo = $('#rgo');


    function rstop() {

        rOn = false;

        clearTimeout(rt);

        if (rgo) {
            rgo.textContent = 'Start'
        }
    }


    function rres() {

        rstop();

        $('#rcue').textContent = 'Ready when you are';
        $('#rsub').textContent = ''
    }


    function rdone() {

        rstop();

        $('#rcue').textContent = 'Well done';
        $('#rsub').textContent = 'Stay still as long as you like.';

        buzz([40, 60, 40]);

        data = load();

        data.done.rel = true;

        save(data);
        render()
    }


    function rstep(i, tense) {

        if (!rOn) return;

        if (i >= groups.length) return rdone();

        if (tense) {

            $('#rcue').textContent = 'Tense';
            $('#rsub').textContent = groups[i];

            buzz(25);

            rt = setTimeout(function() {
                rstep(i, false)
            }, 5000)

        } else {

            $('#rcue').textContent = 'Let go';

            $('#rsub').textContent =
                'Feel the difference. ' +
                (i + 1) +
                ' of ' +
                groups.length;

            buzz(15);

            rt = setTimeout(function() {
                rstep(i + 1, true)
            }, 20000)
        }
    }


    rgo.onclick = function() {

        if (rOn) {
            rres();
            return
        }

        rOn = true;

        rgo.textContent = 'Stop';

        rstep(0, true)
    };

    */

    // updateNavIcons();
    // setInterval(updateNavIcons, 60000);
    // // OR
    // setInterval(() => {
    //     const isNight = isNightTime();

    //     updateMainImage(isNight);
    //     updateNavigation(isNight);
    // }, 60000);

})();















// Sunshine
(function() {

// ---------- Breathing session ----------
const rings = [1, 2, 3, 4].map(n => document.getElementById("ring" + n));
const instruction = document.getElementById("instruction");
const startBtn = document.getElementById("start");

// const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

let cancelSleep = null;

const sleep = ms => new Promise((resolve, reject) => {
  const timer = setTimeout(resolve, ms);
  cancelSleep = () => { clearTimeout(timer); reject(new Error("stopped")); };
});


function lightRing(ring) {
  ring.style.transitionDuration = "0.6s";
  ring.classList.add("on");
}
function fadeRing(ring, seconds) {
  ring.style.transitionDuration = seconds + "s";
  ring.style.transitionTimingFunction = "ease-in-out";
  ring.classList.remove("on");
}


async function oneSigh() {
  // Inhale 1: inner two rings, quick succession
  instruction.textContent = "Inhale 1";
  lightRing(rings[0]); await sleep(0);
  lightRing(rings[1]); await sleep(1500);

  // Inhale 2: outer two rings
  instruction.textContent = "Inhale 2";
  lightRing(rings[2]); await sleep(0);
  lightRing(rings[3]); await sleep(1500);

  // Pause
  instruction.textContent = "Hold";
  await sleep(1500);

  // Exhale seconds, from settings
  const total = 12;

  async function ringExhale() {
    // Exhale sun fade: outer ring collapses first, back into the sun
    const per = total / 4;

    for (let i = 3; i >= 0; i--) {
      instruction.textContent = "Exhale " + Math.round(total - (3 - i) * per) + "s";
      fadeRing(rings[i], per);
      await sleep(per * 1000);
    }
  }

  // Exhale countdown in seconds
  async function countdown() {
    for (let i = total; i >= 0; i--) {
      instruction.textContent = "Exhale " + i + "s";
      await sleep(1000);
    }
  }

  // Starts both right away instead of waiting 1s for A and then 1s for B
  await Promise.all([ringExhale(), countdown()]);

}


const stopBtn = document.getElementById("stop");

startBtn.addEventListener("click", async () => {
  startBtn.disabled = true;
  stopBtn.disabled = false;
  try {
    for (let i = 1; i <= 3; i++) {
      await oneSigh();
      if (i < 3) {
        instruction.textContent = "Rest";
        await sleep(2000);
      }
    }
    instruction.textContent = "Well done. Have a good morning.";
  } catch (err) {
    // Stop was pressed: put everything back to the start
    rings.forEach(ring => {
      ring.style.transitionDuration = "0.6s";
      ring.classList.remove("on");
    });
    instruction.textContent = "Ready when you are";
  }
  startBtn.textContent = "Start";
  startBtn.disabled = false;
  stopBtn.disabled = true;
});

stopBtn.addEventListener("click", () => {
  if (cancelSleep) cancelSleep();
});

}) ();