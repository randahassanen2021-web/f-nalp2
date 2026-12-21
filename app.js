var TABS = [
  ["wordlist", "Word List"],
  ["vocab", "Vocabulary"],
  ["grammar", "Grammar"],
  ["novel", "Gulliver's Travels"],
  ["exams", "General Exams"],
  ["listening", "Listening Texts"],
  ["paragraphs", "Paragraphs"],
  ["answerkey", "Answer Key"]
];
var state = { tab: "vocab", unit: "", gUnit: "", exam: "", ans: {} };
try {
  var saved = JSON.parse(localStorage.getItem("hp2_v8") || "null");
  if (saved && saved.tab) state = saved;
} catch (e) {}

function el(tag, cls, txt) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt !== undefined) n.textContent = String(txt);
  return n;
}
function save() {
  try { localStorage.setItem("hp2_v8", JSON.stringify(state)); } catch (e) {}
}
function updateScore() {
  var k = Object.keys(state.ans).filter(function (x) { return x.indexOf("r_") === 0; });
  var ok = k.filter(function (x) { return state.ans[x] === true; }).length;
  document.getElementById("scorePill").textContent = "Score: " + ok + " / " + k.length;
}
function makeSel(opts, val, cb) {
  var s = el("select");
  opts.forEach(function (v) {
    var o = el("option", "", v);
    o.value = v;
    if (v === val) o.selected = true;
    s.appendChild(o);
  });
  s.onchange = function () { cb(s.value); };
  return s;
}
function addMCQ(box, list, pfx) {
  (list || []).forEach(function (it, i) {
    var q = el("div", "q");
    q.appendChild(el("div", "q-title", (i + 1) + ". " + it.q));
    var grid = el("div", "opts");
    var pk = "p_" + pfx + "_" + i;
    var rk = "r_" + pfx + "_" + i;
    var ch = state.ans[pk];
    it.o.forEach(function (opt, idx) {
      var cls = "opt";
      if (ch !== undefined) {
        if (idx === it.a) cls += " correct";
        else if (idx === ch) cls += " wrong";
      }
      var b = el("button", cls, String.fromCharCode(97 + idx) + ") " + opt);
      b.type = "button";
      b.onclick = function () {
        state.ans[pk] = idx;
        state.ans[rk] = (idx === it.a);
        save();
        draw();
      };
      grid.appendChild(b);
    });
    q.appendChild(grid);
    box.appendChild(q);
  });
}
function addFill(box, list, pfx) {
  (list || []).forEach(function (it, i) {
    var q = el("div", "q");
    q.appendChild(el("div", "q-title", (i + 1) + ". " + it.q));
    var row = el("div", "row");
    var vk = "v_" + pfx + "_" + i;
    var rk = "r_f_" + pfx + "_" + i;
    var inp = el("input");
    inp.type = "text";
    inp.placeholder = "Type answer";
    inp.value = state.ans[vk] || "";
    var btn = el("button", "primary", "Check");
    btn.type = "button";
    btn.onclick = function () {
      var t = inp.value.trim();
      state.ans[vk] = t;
      state.ans[rk] = (t.toLowerCase() === String(it.a).trim().toLowerCase());
      save();
      draw();
    };
    row.appendChild(inp);
    row.appendChild(btn);
    q.appendChild(row);
    if (state.ans[rk] === true) q.appendChild(el("div", "ok", "Correct: " + it.a));
    if (state.ans[rk] === false) q.appendChild(el("div", "bad", "Expected: " + it.a));
    box.appendChild(q);
  });
}
function draw() {
  var nav = document.getElementById("tabs");
  nav.innerHTML = "";
  TABS.forEach(function (p) {
    var b = el("button", state.tab === p[0] ? "active" : "", p[1]);
    b.type = "button";
    b.onclick = function () { state.tab = p[0]; save(); draw(); };
    nav.appendChild(b);
  });
  updateScore();
  var app = document.getElementById("app");
  app.innerHTML = "";
  var D = window.DATA || {};
  var c = el("div", "card");
  if (state.tab === "wordlist") {
    var words = D.wordlist || [];
    if (!words.length) {
      c.appendChild(el("div", "sub", "No items found in DATA.wordlist"));
    } else {
      var g = el("div", "grid");
      words.forEach(function (w) { g.appendChild(el("div", "word", w)); });
      c.appendChild(g);
    }
  } else if (state.tab === "vocab") {
    var u = Object.keys(D.vocab || {});
    if (!u.length) {
      c.appendChild(el("div", "sub", "No items found in DATA.vocab"));
    } else {
      if (u.indexOf(state.unit) === -1) state.unit = u[0];
      var b1 = el("div", "toolbar");
      b1.appendChild(el("strong", "", "Vocabulary"));
      b1.appendChild(makeSel(u, state.unit, function (v) { state.unit = v; save(); draw(); }));
      c.appendChild(b1);
      addMCQ(c, D.vocab[state.unit], "v_" + state.unit);
    }
  } else if (state.tab === "grammar") {
    var unitsObj = (D.grammar && D.grammar.units) ? D.grammar.units : {};
    var gu = Object.keys(unitsObj);
    if (!gu.length) {
      c.appendChild(el("div", "sub", "No items found in DATA.grammar.units"));
    } else {
      if (gu.indexOf(state.gUnit) === -1) state.gUnit = gu[0];
      var b2 = el("div", "toolbar");
      b2.appendChild(el("strong", "", "Grammar"));
      b2.appendChild(makeSel(gu, state.gUnit, function (v) { state.gUnit = v; save(); draw(); }));
      c.appendChild(b2);
      addMCQ(c, unitsObj[state.gUnit].mcq, "gm_" + state.gUnit);
      addFill(c, unitsObj[state.gUnit].fill, "gf_" + state.gUnit);
    }
  } else if (state.tab === "novel") {
    var nov = D.novel || {};
    addMCQ(c, nov.mcq || [], "nov");
    (nov.qa || []).forEach(function (x, i) {
      var d = el("details");
      d.appendChild(el("summary", "", (i + 1) + ". " + x.q));
      d.appendChild(el("p", "", x.a));
      c.appendChild(d);
    });
  } else if (state.tab === "exams") {
    var ex = Object.keys(D.exams || {});
    if (!ex.length) {
      c.appendChild(el("div", "sub", "No items found in DATA.exams"));
    } else {
      if (ex.indexOf(state.exam) === -1) state.exam = ex[0];
      var b3 = el("div", "toolbar");
      b3.appendChild(el("strong", "", "General Exams"));
      b3.appendChild(makeSel(ex, state.exam, function (v) { state.exam = v; save(); draw(); }));
      c.appendChild(b3);
      addMCQ(c, D.exams[state.exam], "ex_" + state.exam);
    }
  } else if (state.tab === "listening") {
    (D.listening || []).forEach(function (x) {
      var d = el("details");
      d.open = true;
      d.appendChild(el("summary", "", x.title));
      d.appendChild(el("p", "", x.text));
      c.appendChild(d);
    });
  } else if (state.tab === "paragraphs") {
    (D.paragraphs || []).forEach(function (x) {
      var d = el("details");
      d.open = true;
      d.appendChild(el("summary", "", x.title));
      d.appendChild(el("p", "", x.text));
      c.appendChild(d);
    });
  } else {
    c.appendChild(el("pre", "", D.answerkey || "No answer key found"));
  }
  app.appendChild(c);
}
document.getElementById("resetBtn").onclick = function () {
  state.ans = {};
  save();
  draw();
};
draw();
