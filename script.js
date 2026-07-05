(function () {
  "use strict";

  // ---------- Music theory data ----------

  var NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  var E_INDEX = 4; // low E string open note
  var A_INDEX = 9; // A string open note

  var QUALITIES = [
    { key: "", label: "Major" },
    { key: "m", label: "Minor" },
    { key: "7", label: "7 (dominant)" },
    { key: "maj7", label: "maj7" },
    { key: "m7", label: "m7" },
    { key: "m7b5", label: "m7♭5" },
    { key: "dim", label: "dim" },
    { key: "dim7", label: "dim7" },
    { key: "aug", label: "aug" },
    { key: "sus2", label: "sus2" },
    { key: "sus4", label: "sus4" },
    { key: "6", label: "6" },
    { key: "m6", label: "m6" },
    { key: "9", label: "9" },
    { key: "add9", label: "add9" },
    { key: "5", label: "5 (power)" }
  ];

  var QUALITY_LABEL = {};
  QUALITIES.forEach(function (q) { QUALITY_LABEL[q.key] = q.label; });

  var QUALITY_SYMBOL = {
    "": "", "m": "m", "7": "7", "maj7": "maj7", "m7": "m7",
    "m7b5": "m7♭5", "dim": "dim", "dim7": "dim7", "aug": "aug",
    "sus2": "sus2", "sus4": "sus4", "6": "6", "m6": "m6",
    "9": "9", "add9": "add9", "5": "5"
  };

  // case: how the roman numeral is displayed, suffix: appended after numeral
  var QUALITY_INFO = {
    "": { case: "upper", suffix: "" },
    "m": { case: "lower", suffix: "" },
    "7": { case: "upper", suffix: "7" },
    "maj7": { case: "upper", suffix: "maj7" },
    "m7": { case: "lower", suffix: "7" },
    "m7b5": { case: "lower", suffix: "ø" },
    "dim": { case: "lower", suffix: "°" },
    "dim7": { case: "lower", suffix: "°7" },
    "aug": { case: "upper", suffix: "+" },
    "sus2": { case: "upper", suffix: "sus2" },
    "sus4": { case: "upper", suffix: "sus4" },
    "6": { case: "upper", suffix: "6" },
    "m6": { case: "lower", suffix: "6" },
    "9": { case: "upper", suffix: "9" },
    "add9": { case: "upper", suffix: "add9" },
    "5": { case: "upper", suffix: "5" }
  };

  var DEGREE_LABELS = ["I", "bII", "II", "bIII", "III", "IV", "#IV", "V", "bVI", "VI", "bVII", "VII"];

  var DIATONIC_MAJOR = [0, 2, 4, 5, 7, 9, 11];
  var DIATONIC_MINOR = [0, 2, 3, 5, 7, 8, 10]; // natural minor

  function getDegreeText(keyRootIdx, chordRootIdx, quality) {
    var diff = ((chordRootIdx - keyRootIdx) % 12 + 12) % 12;
    var numeral = DEGREE_LABELS[diff];
    var info = QUALITY_INFO[quality] || QUALITY_INFO[""];
    if (info.case === "lower") numeral = numeral.toLowerCase();
    return numeral + info.suffix;
  }

  function isDiatonic(keyRootIdx, keyMode, chordRootIdx) {
    var diff = ((chordRootIdx - keyRootIdx) % 12 + 12) % 12;
    var scale = keyMode === "minor" ? DIATONIC_MINOR : DIATONIC_MAJOR;
    return scale.indexOf(diff) !== -1;
  }

  // ---------- Fretboard shapes ----------
  // Fret arrays are [lowE, A, D, G, B, highE]; -1 = muted string.

  var OPEN_CHORDS = {
    "C": [-1, 3, 2, 0, 1, 0],
    "Cmaj7": [-1, 3, 2, 0, 0, 0],
    "C7": [-1, 3, 2, 3, 1, 0],
    "D": [-1, -1, 0, 2, 3, 2],
    "Dm": [-1, -1, 0, 2, 3, 1],
    "D7": [-1, -1, 0, 2, 1, 2],
    "Dmaj7": [-1, -1, 0, 2, 2, 2],
    "Dm7": [-1, -1, 0, 2, 1, 1],
    "Dsus2": [-1, -1, 0, 2, 3, 0],
    "Dsus4": [-1, -1, 0, 2, 3, 3],
    "E": [0, 2, 2, 1, 0, 0],
    "Em": [0, 2, 2, 0, 0, 0],
    "E7": [0, 2, 0, 1, 0, 0],
    "Em7": [0, 2, 0, 0, 0, 0],
    "Esus4": [0, 2, 2, 2, 0, 0],
    "F": [1, 3, 3, 2, 1, 1],
    "Fmaj7": [-1, -1, 3, 2, 1, 0],
    "G": [3, 2, 0, 0, 0, 3],
    "G7": [3, 2, 0, 0, 0, 1],
    "Gmaj7": [3, 2, 0, 0, 0, 2],
    "A": [-1, 0, 2, 2, 2, 0],
    "Am": [-1, 0, 2, 2, 1, 0],
    "A7": [-1, 0, 2, 0, 2, 0],
    "Amaj7": [-1, 0, 2, 1, 2, 0],
    "Am7": [-1, 0, 2, 0, 1, 0],
    "Asus2": [-1, 0, 2, 2, 0, 0],
    "Asus4": [-1, 0, 2, 2, 3, 0],
    "B7": [-1, 2, 1, 2, 0, 2]
  };

  // Movable barre shapes: offsets added to the barre fret. null = muted.
  var E_SHAPE = {
    "": [0, 2, 2, 1, 0, 0],
    "m": [0, 2, 2, 0, 0, 0],
    "7": [0, 2, 0, 1, 0, 0],
    "maj7": [0, 2, 1, 1, 0, 0],
    "m7": [0, 2, 0, 0, 0, 0],
    "sus4": [0, 2, 2, 2, 0, 0],
    "5": [0, 2, 2, null, null, null]
  };

  var A_SHAPE = {
    "": [null, 0, 2, 2, 2, 0],
    "m": [null, 0, 2, 2, 1, 0],
    "7": [null, 0, 2, 0, 2, 0],
    "maj7": [null, 0, 2, 1, 2, 0],
    "m7": [null, 0, 2, 0, 1, 0],
    "sus4": [null, 0, 2, 2, 3, 0],
    "5": [null, 0, 2, null, null, null]
  };

  // Diagram-only approximation for qualities without a dedicated shape.
  var SHAPE_FALLBACK = {
    "m7b5": "m7", "dim": "m", "dim7": "m7", "aug": "",
    "sus2": "sus4", "6": "", "m6": "m", "9": "7", "add9": "", "m9": "m7"
  };

  function buildBarreShape(rootIdx, quality) {
    var shapeQuality = E_SHAPE.hasOwnProperty(quality) ? quality : (SHAPE_FALLBACK[quality] || "");
    var eFret = ((rootIdx - E_INDEX) % 12 + 12) % 12;
    var aFret = ((rootIdx - A_INDEX) % 12 + 12) % 12;
    var template, barreFret;
    if (eFret <= aFret) { template = E_SHAPE[shapeQuality] || E_SHAPE[""]; barreFret = eFret; }
    else { template = A_SHAPE[shapeQuality] || A_SHAPE[""]; barreFret = aFret; }

    return template.map(function (offset) {
      if (offset === null) return -1;
      return barreFret + offset;
    });
  }

  function getChordShape(rootIdx, quality) {
    var rootName = NOTES[rootIdx];
    var key = rootName + quality;
    if (OPEN_CHORDS.hasOwnProperty(key)) return OPEN_CHORDS[key].slice();
    return buildBarreShape(rootIdx, quality);
  }

  // ---------- SVG fretboard rendering ----------

  var SVG_NS = "http://www.w3.org/2000/svg";

  function renderDiagram(frets) {
    var stringGap = 18, fretGap = 22;
    var left = 22, top = 26, rows = 4;
    var width = left + stringGap * 5 + 18;
    var height = top + fretGap * rows + 14;

    var played = [];
    frets.forEach(function (f) { if (f > 0) played.push(f); });
    var maxFret = played.length ? Math.max.apply(null, played) : 0;
    var minFret = played.length ? Math.min.apply(null, played) : 0;
    var baseFret = maxFret <= 4 ? 1 : minFret;

    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);

    function line(x1, y1, x2, y2, strokeWidth, color) {
      var el = document.createElementNS(SVG_NS, "line");
      el.setAttribute("x1", x1); el.setAttribute("y1", y1);
      el.setAttribute("x2", x2); el.setAttribute("y2", y2);
      el.setAttribute("stroke", color || "#5b6270");
      el.setAttribute("stroke-width", strokeWidth || 1);
      svg.appendChild(el);
    }
    function text(x, y, str, size, color, anchor) {
      var el = document.createElementNS(SVG_NS, "text");
      el.setAttribute("x", x); el.setAttribute("y", y);
      el.setAttribute("font-size", size || 10);
      el.setAttribute("fill", color || "#5b6270");
      el.setAttribute("text-anchor", anchor || "middle");
      el.setAttribute("font-family", "Segoe UI, sans-serif");
      el.textContent = str;
      svg.appendChild(el);
    }
    function circle(x, y, r, fill) {
      var el = document.createElementNS(SVG_NS, "circle");
      el.setAttribute("cx", x); el.setAttribute("cy", y);
      el.setAttribute("r", r); el.setAttribute("fill", fill || "#2f6fed");
      svg.appendChild(el);
    }

    // strings (vertical)
    for (var s = 0; s < 6; s++) {
      var x = left + s * stringGap;
      line(x, top, x, top + fretGap * rows, 1);
    }
    // frets (horizontal)
    for (var r = 0; r <= rows; r++) {
      var y = top + r * fretGap;
      if (r === 0 && baseFret === 1) {
        line(left, y, left + stringGap * 5, y, 4, "#1c1f24"); // nut
      } else {
        line(left, y, left + stringGap * 5, y, 1);
      }
    }

    if (baseFret !== 1) {
      text(left - 16, top + fretGap * 0.7, baseFret + "fr", 10, "#6b7280", "middle");
    }

    // barre bar: strings that sit exactly at baseFret and are not muted
    var barreStrings = [];
    frets.forEach(function (f, i) { if (f === baseFret) barreStrings.push(i); });
    if (barreStrings.length >= 2) {
      var first = Math.min.apply(null, barreStrings);
      var last = Math.max.apply(null, barreStrings);
      var barY = top + 1 * fretGap - fretGap / 2;
      var el = document.createElementNS(SVG_NS, "rect");
      el.setAttribute("x", left + first * stringGap - 6);
      el.setAttribute("y", barY - 6);
      el.setAttribute("width", (last - first) * stringGap + 12);
      el.setAttribute("height", 12);
      el.setAttribute("rx", 6);
      el.setAttribute("fill", "#2f6fed");
      el.setAttribute("opacity", "0.28");
      svg.appendChild(el);
    }

    // markers above nut + dots
    frets.forEach(function (f, i) {
      var x = left + i * stringGap;
      if (f === -1) {
        text(x, top - 12, "×", 11, "#c0392b");
      } else if (f === 0) {
        text(x, top - 12, "○", 10, "#6b7280");
      } else {
        var row = f - baseFret + 1;
        if (row >= 1 && row <= rows) {
          var y = top + (row - 1) * fretGap + fretGap / 2;
          circle(x, y, 6.5, "#2f6fed");
        }
      }
    });

    return svg;
  }

  // ---------- Chord naming ----------

  function chordName(chord) {
    var name = NOTES[chord.root] + QUALITY_SYMBOL[chord.quality];
    if (chord.bass !== null && chord.bass !== undefined && chord.bass !== "") {
      name += "/" + NOTES[chord.bass];
    }
    return name;
  }

  // ---------- Text parsing (paste import) ----------

  var NATURAL_NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  var QUALITY_ALIASES = {
    "": "", "maj": "", "major": "", "M": "",
    "m": "m", "min": "m", "minor": "m", "-": "m",
    "7": "7", "dom7": "7",
    "maj7": "maj7", "M7": "maj7", "Δ7": "maj7", "Δ": "maj7",
    "m7": "m7", "min7": "m7", "-7": "m7",
    "m7b5": "m7b5", "m7-5": "m7b5", "min7b5": "m7b5", "ø": "m7b5", "ø7": "m7b5",
    "dim": "dim", "o": "dim", "°": "dim",
    "dim7": "dim7", "o7": "dim7", "°7": "dim7",
    "aug": "aug", "+": "aug",
    "sus2": "sus2",
    "sus4": "sus4", "sus": "sus4",
    "6": "6",
    "m6": "m6", "min6": "m6",
    "9": "9",
    "add9": "add9",
    "5": "5"
  };

  function noteNameToIndex(letter, accidental) {
    var base = NATURAL_NOTE[letter.toUpperCase()];
    if (base === undefined) return null;
    var shift = accidental === "#" ? 1 : (accidental === "b" ? -1 : 0);
    return ((base + shift) % 12 + 12) % 12;
  }

  function parseChordToken(token) {
    var m = /^([A-Ga-g])(#|b)?([^\/]*)(?:\/([A-Ga-g])(#|b)?)?$/.exec(token);
    if (!m) return null;
    var root = noteNameToIndex(m[1], m[2]);
    if (root === null) return null;
    var qualityRaw = (m[3] || "").trim();
    var quality = QUALITY_ALIASES.hasOwnProperty(qualityRaw) ? QUALITY_ALIASES[qualityRaw] : "";
    var bass = null;
    if (m[4]) bass = noteNameToIndex(m[4], m[5]);
    return { type: "chord", root: root, quality: quality, bass: bass };
  }

  function parseChordText(text) {
    var items = [];
    var lines = text.split(/\r?\n/);
    lines.forEach(function (rawLine, lineIndex) {
      var line = rawLine.trim();
      if (line === "") return;

      var labelMatch = /^\[(.+)\]$/.exec(line) || /^(.+)[:：]$/.exec(line);
      if (labelMatch) {
        items.push({ type: "label", text: labelMatch[1].trim() });
        return;
      }

      var tokens = line.replace(/\|/g, " ").split(/\s+/).filter(Boolean);
      var any = false;
      tokens.forEach(function (tok) {
        var chord = parseChordToken(tok);
        if (chord) { items.push(chord); any = true; }
      });
      if (any && lineIndex < lines.length - 1) {
        items.push({ type: "break" });
      }
    });
    // drop a trailing break so we don't leave an empty row at the end
    while (items.length && items[items.length - 1].type === "break") items.pop();
    return items;
  }

  // ---------- Clipboard export ----------

  function buildPlainText() {
    var lines = [];
    if (state.title) lines.push(state.title);
    var modeLabel = state.keyMode === "minor" ? "Minor" : "Major";
    var keyLine = "Key: " + NOTES[state.keyRoot] + " " + modeLabel;
    if (state.tempo) keyLine += "   Tempo: " + state.tempo + " BPM";
    lines.push(keyLine);
    lines.push("");

    var currentLine = [];
    function flush() {
      if (currentLine.length) lines.push(currentLine.join(" "));
      currentLine = [];
    }
    state.items.forEach(function (item) {
      if (item.type === "chord") {
        currentLine.push(chordName(item));
      } else if (item.type === "break") {
        flush();
      } else if (item.type === "label") {
        flush();
        lines.push("[" + item.text + "]");
      }
    });
    flush();
    return lines.join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  // ---------- App state ----------

  var STORAGE_KEY = "guitarChordChart_v1";

  var state = {
    title: "",
    tempo: "",
    keyRoot: 0,
    keyMode: "major",
    showDiagrams: true,
    items: []
  };

  var editingIndex = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        state = Object.assign(state, parsed);
      }
    } catch (e) { /* ignore corrupt storage */ }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // ---------- DOM setup ----------

  var els = {};

  function populateNoteSelect(select, includeNone) {
    select.innerHTML = "";
    if (includeNone) {
      var opt = document.createElement("option");
      opt.value = ""; opt.textContent = "(なし)";
      select.appendChild(opt);
    }
    NOTES.forEach(function (n, i) {
      var o = document.createElement("option");
      o.value = i; o.textContent = n;
      select.appendChild(o);
    });
  }

  function populateQualitySelect(select) {
    select.innerHTML = "";
    QUALITIES.forEach(function (q) {
      var o = document.createElement("option");
      o.value = q.key; o.textContent = q.label;
      select.appendChild(o);
    });
  }

  function init() {
    els.songTitle = document.getElementById("songTitle");
    els.songTempo = document.getElementById("songTempo");
    els.keyRoot = document.getElementById("keyRoot");
    els.keyModeGroup = document.getElementById("keyModeGroup");
    els.toggleDiagrams = document.getElementById("toggleDiagrams");
    els.addRoot = document.getElementById("addRoot");
    els.addQuality = document.getElementById("addQuality");
    els.addBass = document.getElementById("addBass");
    els.chordSequence = document.getElementById("chordSequence");
    els.printTitle = document.getElementById("printTitle");
    els.printKey = document.getElementById("printKey");
    els.pasteArea = document.getElementById("pasteArea");
    els.btnCopy = document.getElementById("btnCopy");

    populateNoteSelect(els.keyRoot, false);
    populateNoteSelect(els.addRoot, false);
    populateNoteSelect(els.addBass, true);
    populateQualitySelect(els.addQuality);

    loadState();

    els.songTitle.value = state.title;
    els.songTempo.value = state.tempo;
    els.keyRoot.value = state.keyRoot;
    els.toggleDiagrams.checked = state.showDiagrams;
    setKeyModeButtons(state.keyMode);

    els.songTitle.addEventListener("input", function () {
      state.title = els.songTitle.value;
      saveState();
      renderPrintHeader();
    });

    els.songTempo.addEventListener("input", function () {
      state.tempo = els.songTempo.value;
      saveState();
      renderPrintHeader();
    });

    els.toggleDiagrams.addEventListener("change", function () {
      state.showDiagrams = els.toggleDiagrams.checked;
      saveState();
      render();
    });

    els.keyRoot.addEventListener("change", function () {
      state.keyRoot = parseInt(els.keyRoot.value, 10);
      saveState();
      render();
    });

    els.keyModeGroup.querySelectorAll(".mode-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.keyMode = btn.getAttribute("data-mode");
        setKeyModeButtons(state.keyMode);
        saveState();
        render();
      });
    });

    document.getElementById("btnAddChord").addEventListener("click", function () {
      state.items.push({
        type: "chord",
        root: parseInt(els.addRoot.value, 10),
        quality: els.addQuality.value,
        bass: els.addBass.value === "" ? null : parseInt(els.addBass.value, 10)
      });
      saveState();
      render();
    });

    document.getElementById("btnAddBreak").addEventListener("click", function () {
      state.items.push({ type: "break" });
      saveState();
      render();
    });

    document.getElementById("btnAddLabel").addEventListener("click", function () {
      state.items.push({ type: "label", text: "Verse" });
      saveState();
      render();
    });

    document.getElementById("btnTransposeUp").addEventListener("click", function () { transpose(1); });
    document.getElementById("btnTransposeDown").addEventListener("click", function () { transpose(-1); });

    document.getElementById("btnPrint").addEventListener("click", function () {
      if (editingIndex !== null) { editingIndex = null; render(); }
      window.print();
    });

    document.getElementById("btnClear").addEventListener("click", function () {
      if (confirm("コード進行をすべて削除します。よろしいですか？")) {
        state.items = [];
        saveState();
        render();
      }
    });

    els.btnCopy.addEventListener("click", function () {
      var text = buildPlainText();
      copyText(text).then(function () {
        var original = els.btnCopy.textContent;
        els.btnCopy.textContent = "コピーしました";
        setTimeout(function () { els.btnCopy.textContent = original; }, 1500);
      });
    });

    document.getElementById("btnImportPaste").addEventListener("click", function () {
      var parsed = parseChordText(els.pasteArea.value);
      if (!parsed.length) return;
      state.items = state.items.concat(parsed);
      els.pasteArea.value = "";
      saveState();
      render();
    });

    render();
  }

  function setKeyModeButtons(mode) {
    els.keyModeGroup.querySelectorAll(".mode-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-mode") === mode);
    });
  }

  function transpose(semitones) {
    state.keyRoot = ((state.keyRoot + semitones) % 12 + 12) % 12;
    state.items.forEach(function (item) {
      if (item.type !== "chord") return;
      item.root = ((item.root + semitones) % 12 + 12) % 12;
      if (item.bass !== null && item.bass !== undefined) {
        item.bass = ((item.bass + semitones) % 12 + 12) % 12;
      }
    });
    els.keyRoot.value = state.keyRoot;
    saveState();
    render();
  }

  function moveItem(index, dir) {
    var newIndex = index + dir;
    if (newIndex < 0 || newIndex >= state.items.length) return;
    var tmp = state.items[index];
    state.items[index] = state.items[newIndex];
    state.items[newIndex] = tmp;
    if (editingIndex === index) editingIndex = newIndex;
    else if (editingIndex === newIndex) editingIndex = index;
    saveState();
    render();
  }

  function removeItem(index) {
    state.items.splice(index, 1);
    if (editingIndex === index) editingIndex = null;
    else if (editingIndex !== null && editingIndex > index) editingIndex -= 1;
    saveState();
    render();
  }

  function renderPrintHeader() {
    els.printTitle.textContent = state.title || "(無題)";
    var modeLabel = state.keyMode === "minor" ? "Minor" : "Major";
    var text = "Key: " + NOTES[state.keyRoot] + " " + modeLabel;
    if (state.tempo) text += "   Tempo: " + state.tempo + " BPM";
    els.printKey.textContent = text;
  }

  function render() {
    renderPrintHeader();

    var container = els.chordSequence;
    container.innerHTML = "";
    container.classList.toggle("diagrams-hidden", !state.showDiagrams);

    state.items.forEach(function (item, index) {
      var node;
      if (item.type === "chord") {
        node = renderChordCard(item, index);
      } else if (item.type === "break") {
        node = document.createElement("div");
        node.className = "line-break";
      } else if (item.type === "label") {
        node = renderLabel(item, index);
      }
      container.appendChild(node);
    });
  }

  function renderChordCard(item, index) {
    var card = document.createElement("div");
    var diatonic = isDiatonic(state.keyRoot, state.keyMode, item.root);
    card.className = "chord-card " + (diatonic ? "diatonic" : "non-diatonic");

    var isEditing = editingIndex === index;

    if (isEditing) {
      card.appendChild(renderChordEditForm(item));
    } else {
      var name = document.createElement("div");
      name.className = "chord-name";
      name.textContent = chordName(item);
      name.title = "クリックして編集";
      name.addEventListener("click", function () {
        editingIndex = index;
        render();
      });
      card.appendChild(name);

      var degree = document.createElement("div");
      degree.className = "chord-degree";
      degree.textContent = getDegreeText(state.keyRoot, item.root, item.quality);
      card.appendChild(degree);
    }

    var shape = getChordShape(item.root, item.quality);
    card.appendChild(renderDiagram(shape));

    var controls = document.createElement("div");
    controls.className = "card-controls";

    var btnLeft = document.createElement("button");
    btnLeft.textContent = "←";
    btnLeft.addEventListener("click", function () { moveItem(index, -1); });

    var btnEdit = document.createElement("button");
    btnEdit.textContent = isEditing ? "閉じる" : "編集";
    btnEdit.addEventListener("click", function () {
      editingIndex = isEditing ? null : index;
      render();
    });

    var btnRemove = document.createElement("button");
    btnRemove.textContent = "✕";
    btnRemove.addEventListener("click", function () {
      if (editingIndex === index) editingIndex = null;
      removeItem(index);
    });

    var btnRight = document.createElement("button");
    btnRight.textContent = "→";
    btnRight.addEventListener("click", function () { moveItem(index, 1); });

    controls.appendChild(btnLeft);
    controls.appendChild(btnEdit);
    controls.appendChild(btnRemove);
    controls.appendChild(btnRight);
    card.appendChild(controls);

    return card;
  }

  function renderChordEditForm(item) {
    var wrap = document.createElement("div");
    wrap.className = "chord-edit";

    var rootSel = document.createElement("select");
    populateNoteSelect(rootSel, false);
    rootSel.value = item.root;
    rootSel.addEventListener("change", function () {
      item.root = parseInt(rootSel.value, 10);
      saveState();
      render();
    });

    var qualSel = document.createElement("select");
    populateQualitySelect(qualSel);
    qualSel.value = item.quality;
    qualSel.addEventListener("change", function () {
      item.quality = qualSel.value;
      saveState();
      render();
    });

    var bassSel = document.createElement("select");
    populateNoteSelect(bassSel, true);
    bassSel.value = (item.bass === null || item.bass === undefined) ? "" : item.bass;
    bassSel.addEventListener("change", function () {
      item.bass = bassSel.value === "" ? null : parseInt(bassSel.value, 10);
      saveState();
      render();
    });

    wrap.appendChild(rootSel);
    wrap.appendChild(qualSel);
    wrap.appendChild(bassSel);

    var degree = document.createElement("div");
    degree.className = "chord-degree";
    degree.textContent = getDegreeText(state.keyRoot, item.root, item.quality);
    wrap.appendChild(degree);

    return wrap;
  }

  function renderLabel(item, index) {
    var wrap = document.createElement("div");
    wrap.className = "section-label";

    var input = document.createElement("input");
    input.type = "text";
    input.value = item.text;
    input.addEventListener("input", function () {
      item.text = input.value;
      saveState();
    });
    wrap.appendChild(input);

    var btnRemove = document.createElement("button");
    btnRemove.textContent = "✕";
    btnRemove.addEventListener("click", function () { removeItem(index); });
    wrap.appendChild(btnRemove);

    return wrap;
  }

  document.addEventListener("DOMContentLoaded", init);

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline caching is best-effort */ });
    });
  }
})();
