
// ===========================================================
// HISTORY OF THE DAY ARTICLE - DAILY DISCOVERIES TAB 
// ===========================================================

(function () {
  const SI_API_KEY = "DEMO_KEY";
  const SEARCHES = [     
    "archaeological site",
    "geological formation",
    "historical event",
    "fossil",
    "ancient artifact"
  ];

  // Shown if there's no key or the request fails
  const FALLBACK = [
    {
      title: "The Great Unconformity",
      era: "~1.6 to 0.5 billion years ago",
      place: "Grand Canyon, Arizona, USA",
      kind: "Geological formation",
      source: "Sample entry",
      description: "In places, a layer of rock about 500 million years old sits directly on rock more than a billion years older. Roughly a billion years of Earth's history is simply missing from the record."
    },
    {
      title: "Göbekli Tepe",
      era: "c. 9500 BCE",
      place: "Southeastern Türkiye",
      kind: "Archaeological site",
      source: "Sample entry",
      description: "Carved stone pillars were raised here some 6,000 years before Stonehenge, by people who had not yet begun farming. It is among the oldest known monumental structures."
    },
    {
      title: "The Great Fire of London",
      era: "2–6 September 1666",
      place: "London, England",
      kind: "Historical event",
      source: "Sample entry",
      description: "Starting in a baker's shop on Pudding Lane, the fire destroyed around 13,000 houses and old St Paul's Cathedral, yet the recorded death toll was strikingly low."
    }
  ];

  const $ = id => document.getElementById(id);
  const ICONS = {
    era:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    place: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    kind:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18l5-8 4 5 3-4 6 7z"/></svg>',
    source:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>'
  };

  // Clock hands follow the viewer's real time
  function setClock() {
    const d = new Date();
    const h = (d.getHours() % 12) + d.getMinutes() / 60;
    $("dd-hour").style.transform = "rotate(" + h * 30 + "deg)";
    $("dd-minute").style.transform = "rotate(" + d.getMinutes() * 6 + "deg)";
  }
  setClock();
  setInterval(setClock, 60000);

  // Same item all day, new one tomorrow
  function daySeed() {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  function pick(obj, path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }
  function first(v) { return Array.isArray(v) ? v[0] : v; }
  function textOf(v) { v = first(v); return v && typeof v === "object" ? (v.content || "") : (v || ""); }

  // Map a Smithsonian Open Access record to shape
  function mapRecord(row) {
    const c = row.content || {};
    const free = c.freetext || {};
    const notes = (free.notes || []).map(n => n.content).filter(Boolean);
    const media = pick(c, "descriptiveNonRepeating.online_media.media") || [];
    const img = media.find(m => (m.type || "").toLowerCase() === "images");
    return {
      title: row.title || textOf(pick(c, "descriptiveNonRepeating.title")) || "Untitled discovery",
      era: textOf(free.date) || textOf(pick(c, "indexedStructured.date")) || "Date unknown",
      place: textOf(free.place) || textOf(pick(c, "indexedStructured.geoLocation.L2")) || "Place unknown",
      kind: textOf(free.objectType) || textOf(pick(c, "indexedStructured.object_type")) || "Collection item",
      source: textOf(pick(c, "descriptiveNonRepeating.data_source")) || "Smithsonian",
      description: notes[0] || textOf(free.physicalDescription) || "No description is available for this record yet.",
      image: img ? img.content : null,
      url: pick(c, "descriptiveNonRepeating.record_link")
    };
  }

  async function fetchSmithsonian() {
    if (!SI_API_KEY) throw new Error("no key");
    const seed = daySeed();
    const q = SEARCHES[seed % SEARCHES.length] + " AND online_media_type:\"Images\"";
    const base = "https://api.si.edu/openaccess/api/v1.0/search?api_key=" + encodeURIComponent(SI_API_KEY) +
                 "&q=" + encodeURIComponent(q);
    const head = await (await fetch(base + "&rows=0")).json();
    const total = Math.min(pick(head, "response.rowCount") || 0, 1000);
    if (!total) throw new Error("no results");
    const start = (seed * 7919) % total;
    const res = await (await fetch(base + "&rows=1&start=" + start)).json();
    const row = pick(res, "response.rows.0");
    if (!row) throw new Error("empty");
    return mapRecord(row);
  }

  function addMeta(list, icon, label) {
    const li = document.createElement("li");
    li.innerHTML = icon;
    li.appendChild(document.createTextNode(label));
    list.appendChild(li);
  }
 
  function render(item) {
    $("dd-title").textContent = item.title;
    $("dd-body").textContent = item.description;

    const meta = $("dd-meta");
    meta.textContent = "";
    addMeta(meta, ICONS.era, item.era);
    addMeta(meta, ICONS.kind, item.kind);

    const details = $("dd-details");
    details.textContent = "";
    [["era", "When", item.era], ["place", "Where", item.place],
     ["kind", "What it is", item.kind], ["source", "From", item.source]].forEach(([k, label, val]) => {
      const li = document.createElement("li");
      const icon = document.createElement("div");
      icon.className = "dd-icon";
      icon.innerHTML = ICONS[k];
      const txt = document.createElement("div");
      const s = document.createElement("strong"); s.textContent = label;
      const v = document.createElement("span"); v.className = "dd-val"; v.textContent = val;
      txt.append(s, v);
      li.append(icon, txt);
      details.appendChild(li);
    });

    const photo = $("dd-photo");
    if (item.image) { $("dd-img").src = item.image; $("dd-img").alt = item.title; photo.hidden = false; }
    else photo.hidden = true;

    const src = $("dd-source");
    if (item.url) { src.href = item.url; src.hidden = false; } else src.hidden = true;

    $("dd-status").hidden = true;
    $("dd-content").hidden = false;
  }

  async function load() {
    try {
      render(await fetchSmithsonian());
    } catch (e) {
      render(FALLBACK[daySeed() % FALLBACK.length]);
    }
  }
  load();
})();





// ===========================================================
// WORD OF THE DAY ARTICLE - DAILY DISCOVERIES TAB 
// ===========================================================


(function () {
  const $ = id => document.getElementById(id);

  // Same pick all day, new one tomorrow (local time)
  function dayNumber() {
    const now = new Date();
    return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
  }

  const ICONS = {
    clock:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    tag:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/></svg>',
    link:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12h6M7 8H6a4 4 0 0 0 0 8h1M17 8h1a4 4 0 0 1 0 8h-1"/></svg>',
    book:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6"/></svg>',
    family: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18l5-8 4 5 3-4 6 7z"/></svg>',
    gem:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 5 3-5M12 9v11"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/></svg>'
  };

  function addMeta(list, icon, label, extraClass) {
    const li = document.createElement("li");
    if (extraClass) li.className = extraClass;
    if (icon) li.insertAdjacentHTML("beforeend", icon);
    li.appendChild(document.createTextNode(label));
    list.appendChild(li);
  }

  // Same markup as the discovery card's "key details" rows. Skips rows with no value.
  function addDetail(list, iconKey, label, value) {
    if (!value) return;
    const li = document.createElement("li");
    const icon = document.createElement("div");
    icon.className = "dd-icon";
    icon.innerHTML = ICONS[iconKey];
    const txt = document.createElement("div");
    const s = document.createElement("strong"); s.textContent = label;
    const v = document.createElement("span"); v.className = "dd-val"; v.textContent = value;
    txt.append(s, v);
    li.append(icon, txt);
    list.appendChild(li);
  }

  async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }

  /* =====================================================
     WORD OF THE DAY
     Curated list picks the word.  Free Dictionary API fills in the details.
     If the API is down or has no example, text below is used.
     ===================================================== */
  const WORDS = [
    { w: "petrichor",    pos: "noun",      d: "The pleasant, earthy smell after rain falls on dry ground.", ex: "She opened the window and breathed in the petrichor as the storm moved on." },
    { w: "serendipity",  pos: "noun",      d: "The happy accident of finding something good without looking for it.", ex: "It was pure serendipity that the old map fell out of the book he'd picked at random." },
    { w: "ephemeral",    pos: "adjective", d: "Lasting for a very short time.", ex: "The frost patterns were ephemeral, gone by mid-morning." },
    { w: "halcyon",      pos: "adjective", d: "Calm, peaceful and happy, often describing a time in the past.", ex: "They remembered the halcyon summers of their childhood by the lake." },
    { w: "mellifluous",  pos: "adjective", d: "Sweet and smooth to the ear.", ex: "The cellist's mellifluous tone filled the quiet hall." },
    { w: "equinox",      pos: "noun",      d: "The time twice a year when day and night are almost exactly equal in length.", ex: "Crowds gathered at the stones to watch the sunrise on the equinox." },
    { w: "ineffable",    pos: "adjective", d: "Too great or beautiful to be put into words.", ex: "Standing on the ridge at dawn, he felt an ineffable calm." },
    { w: "vestige",      pos: "noun",      d: "A small trace of something that once existed.", ex: "The crumbling wall was the last vestige of the Roman fort." },
    { w: "zenith",       pos: "noun",      d: "The highest point reached by something, such as the sun in the sky.", ex: "At noon the sun reached its zenith above the quarry." },
    { w: "gossamer",     pos: "noun",      d: "A very fine, light, delicate thread or fabric, like a spider's web.", ex: "Dew had turned every strand of gossamer in the hedge into silver." },
    { w: "perennial",    pos: "adjective", d: "Lasting or returning year after year.", ex: "The village's perennial flower show draws visitors every June." },
    { w: "cadence",      pos: "noun",      d: "The rise and fall of sound or movement, like the rhythm of speech or footsteps.", ex: "The guide spoke with a slow, steady cadence that made the cave feel safe." },
    { w: "fathom",       pos: "verb",      d: "To understand something after thinking about it carefully.", ex: "It is hard to fathom how long the canyon took to form." },
    { w: "luminous",     pos: "adjective", d: "Giving off or reflecting soft light.", ex: "The shallows were luminous in the late-afternoon sun." },
    { w: "solstice",     pos: "noun",      d: "One of the two days a year when the sun is at its highest or lowest point in the sky.", ex: "On the winter solstice the longest night finally turns toward light." },
    { w: "tranquil",     pos: "adjective", d: "Calm, quiet and free from disturbance.", ex: "The tranquil pool reflected the hills like glass." }
  ];

  function firstExample(entry) {
    for (const m of entry.meanings || [])
      for (const d of m.definitions || [])
        if (d.example) return { meaning: m, def: d };
    return null;
  }

  async function loadWord() {
    const pick = WORDS[dayNumber() % WORDS.length];
    const out = { word: pick.w, pos: pick.pos, phonetic: "", def: pick.d, ex: pick.ex, synonyms: [], origin: "" };
    try {
      const data = await getJSON("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(pick.w));
      const entry = data[0];
      const found = firstExample(entry);
      const meaning = found ? found.meaning : (entry.meanings || [])[0];
      const def = found ? found.def : meaning && (meaning.definitions || [])[0];
      if (def && def.definition) out.def = def.definition;
      if (found) out.ex = found.def.example;      // else keep our own sentence
      if (meaning) {
        out.pos = meaning.partOfSpeech || out.pos;
        out.synonyms = ((def && def.synonyms && def.synonyms.length ? def.synonyms : meaning.synonyms) || []).slice(0, 4);
      }
      out.phonetic = entry.phonetic || ((entry.phonetics || []).find(p => p.text) || {}).text || "";
      out.origin = entry.origin || "";
    } catch (e) { /* keep curated fallback */ }
    return out;
  }

  function renderWord(w) {
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    $("dd-w-word").textContent = cap(w.word);

    const meta = $("dd-w-meta");
    meta.textContent = "";
    addMeta(meta, ICONS.clock, "Word of the day");
    if (w.pos) addMeta(meta, ICONS.tag, w.pos);
    if (w.phonetic) addMeta(meta, "", w.phonetic, "dd-phon");

    $("dd-w-def").textContent = cap(w.def);
    $("dd-w-sentence").textContent = "“" + cap(w.ex.replace(/^["“]|["”]$/g, "")) + (/[.!?]$/.test(w.ex) ? "" : ".") + "”";

    const details = $("dd-w-details");
    details.textContent = "";
    addDetail(details, "link", "Similar words", w.synonyms.join(", "));
    addDetail(details, "book", "Origin", w.origin);

    $("dd-w-status").hidden = true;
    $("dd-w-content").hidden = false;
  }

  loadWord().then(renderWord);

  /* =====================================================
     ROCK OF THE DAY
     Curated list picks the rock and holds the minerals. Wikipedia 
     supplies the description and photo.  Macrostrat adds
     its geological classification when the rock is in its lexicon.
     (switch to API if available)
     ===================================================== */
  const ROCKS = [
    { name: "Mica schist", wiki: "Schist",      lith: "schist",     cls: "Metamorphic", minerals: "Mica, quartz, garnet" },
    { name: "Granite",     wiki: "Granite",     lith: "granite",    cls: "Igneous",     minerals: "Quartz, feldspar, mica" },
    { name: "Basalt",      wiki: "Basalt",      lith: "basalt",     cls: "Igneous",     minerals: "Plagioclase, pyroxene, olivine" },
    { name: "Obsidian",    wiki: "Obsidian",    lith: "obsidian",   cls: "Igneous",     minerals: "Volcanic glass, mostly silica" },
    { name: "Pumice",      wiki: "Pumice",      lith: "pumice",     cls: "Igneous",     minerals: "Volcanic glass full of gas bubbles" },
    { name: "Gabbro",      wiki: "Gabbro",      lith: "gabbro",     cls: "Igneous",     minerals: "Pyroxene, plagioclase" },
    { name: "Limestone",   wiki: "Limestone",   lith: "limestone",  cls: "Sedimentary", minerals: "Calcite" },
    { name: "Sandstone",   wiki: "Sandstone",   lith: "sandstone",  cls: "Sedimentary", minerals: "Quartz, feldspar" },
    { name: "Chalk",       wiki: "Chalk",       lith: "chalk",      cls: "Sedimentary", minerals: "Calcite from microscopic shells" },
    { name: "Shale",       wiki: "Shale",       lith: "shale",      cls: "Sedimentary", minerals: "Clay minerals, quartz" },
    { name: "Flint",       wiki: "Flint",       lith: "flint",      cls: "Sedimentary", minerals: "Microcrystalline quartz" },
    { name: "Marble",      wiki: "Marble",      lith: "marble",     cls: "Metamorphic", minerals: "Calcite, dolomite" },
    { name: "Slate",       wiki: "Slate",       lith: "slate",      cls: "Metamorphic", minerals: "Clay minerals, mica, quartz" },
    { name: "Gneiss",      wiki: "Gneiss",      lith: "gneiss",     cls: "Metamorphic", minerals: "Quartz, feldspar, mica" },
    { name: "Quartzite",   wiki: "Quartzite",   lith: "quartzite",  cls: "Metamorphic", minerals: "Quartz" },
    { name: "Serpentinite",wiki: "Serpentinite",lith: "serpentinite",cls: "Metamorphic",minerals: "Serpentine minerals" }
  ];

  function shorten(text, max) {
    if (!text || text.length <= max) return text || "";
    const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
    let out = "";
    for (const s of sentences) {
      if ((out + s).length > max && out) break;
      out += s;
    }
    return out.trim();
  }

  async function loadRock() {
    const rock = ROCKS[(dayNumber() * 3) % ROCKS.length]; // offset so it doesn't move in step with the word
    const out = { ...rock, description: "", image: null, url: "", group: "", type: "" };

    const wikiP = getJSON("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(rock.wiki))
      .then(s => {
        out.description = shorten(s.extract, 330);
        out.image = s.thumbnail ? s.thumbnail.source : null;
        out.url = s.content_urls && s.content_urls.desktop ? s.content_urls.desktop.page : "";
      }).catch(() => {});

    const macroP = getJSON("https://macrostrat.org/api/v2/defs/lithologies?all")
      .then(r => {
        const rows = (r.success && r.success.data) || [];
        const hit = rows.find(x => (x.name || "").toLowerCase() === rock.lith);
        if (hit) { out.group = hit.group || ""; out.type = hit.type || ""; }
      }).catch(() => {});

    await Promise.all([wikiP, macroP]);
    return out;
  }

  function renderRock(r) {
    $("dd-r-title").textContent = r.name;

    const meta = $("dd-r-meta");
    meta.textContent = "";
    addMeta(meta, ICONS.clock, "Rock of the day");
    addMeta(meta, ICONS.family, r.cls);

    $("dd-r-body").textContent = r.description || r.name + " is a " + r.cls.toLowerCase() + " rock.";

    const photo = $("dd-r-photo");
    if (r.image) { $("dd-r-img").src = r.image; $("dd-r-img").alt = r.name; photo.hidden = false; }
    else photo.hidden = true;

    const details = $("dd-r-details");
    details.textContent = "";
    addDetail(details, "family", "Rock family", r.cls);
    addDetail(details, "gem", "Main minerals", r.minerals);
    const cls = [r.type, r.group].filter(Boolean).join(", ");
    addDetail(details, "layers", "Classified as", cls && cls.charAt(0).toUpperCase() + cls.slice(1));

    const src = $("dd-r-source");
    if (r.url) { src.href = r.url; src.hidden = false; } else src.hidden = true;

    $("dd-r-status").hidden = true;
    $("dd-r-content").hidden = false;
  }

  loadRock().then(renderRock);
})();