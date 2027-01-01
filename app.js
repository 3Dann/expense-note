(function () {
  "use strict";
  var D = null, E = "", $ = function (i) { return document.getElementById(i); }, id = "", sent = "", touched = false, busy = false, attempt = 0;
  function newId() { var a = new Uint8Array(12); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function chips(box, name, list, sel) { list.forEach(function (t) { var l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
    l.className = "ch"; i.type = "radio"; i.name = name; i.value = t; i.checked = t === sel; s.textContent = t; l.appendChild(i); l.appendChild(s); $(box).appendChild(l); }); }
  function val(name) { var x = document.querySelector("input[name=" + name + "]:checked"); return x ? x.value : ""; }
  // הקישור האישי: #<מזהה השמירה בגוגל>.<מספר המשלם>. הוא נשמר בטלפון בלבד, ואינו נשלח לאתר הזה
  var store = { get: function (k) { try { return localStorage.getItem(k) || ""; } catch (x) { return ""; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (x) { /* אין אחסון: הקישור עצמו מספיק */ } } };
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  if (!ios) { var ml = document.createElement("link"); ml.rel = "manifest"; ml.href = "manifest.webmanifest"; document.head.appendChild(ml); }   // באייפון הסמל שומר את הקישור המלא
  function link() {
    var re = /^([\w-]{40,120})\.(\d)$/, now = location.hash.slice(1), old = store.get("link");
    if (!re.test(now)) return re.exec(old);
    if (re.test(old) && old.split(".")[0] !== now.split(".")[0] && !confirm("הקישור הזה שומר רישומים במקום אחר מהקישור הקודם. להחליף?")) return re.exec(old);
    store.set("link", now); return re.exec(now);
  }
  function need(t) { $("need").textContent = t; $("need").hidden = !t; $("f").hidden = !!t; }
  function show(d) {
    var who = val("payer") || d.payers[L[2] - 1] || "", how = val("method"), cat = $("cat").value; D = d;
    $("methods").textContent = ""; $("payers").textContent = ""; while ($("cat").options.length > 1) $("cat").remove(1);
    chips("methods", "method", d.methods, how); chips("payers", "payer", d.payers, who);
    d.cats.slice().sort(function (a, b) { return a.localeCompare(b, "he", { numeric: true }); }).forEach(function (c) { var o = document.createElement("option"); o.textContent = c; o.value = c; $("cat").appendChild(o); }); $("cat").value = cat; if (!$("cat").value) $("cat").value = ""; paint();
    need("");
  }
  // בחירת סעיף עם חיפוש. הבחירה עצמה נשמרת בשדה הרגיל; בדפדפן ישן, או בדף ישן שנשמר בטלפון, השדה הרגיל נשאר
  var rich = !!$("catb") && typeof HTMLDialogElement === "function";
  function paint() { if (rich) $("catt").textContent = $("cat").options[$("cat").selectedIndex].textContent; }
  function plain(t) { return t.toLowerCase().replace(/["'׳״„”.,()\-–]/g, "").replace(/\s+/g, " ").trim(); }
  function found() {
    var q = plain($("cq").value), all = Array.prototype.slice.call($("cat").options);
    if (!q) return all;
    function rank(o) { var n = plain(o.textContent); return n.indexOf(q) === 0 ? 0 : n.indexOf(" " + q) >= 0 ? 1 : n.indexOf(q) >= 0 ? 2 : 9; }
    return all.map(function (o, i) { return [rank(o), i, o]; }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
  }
  function drawCats() {
    var l = found(); $("cu").textContent = ""; $("cn").textContent = l.length ? "" : "אין סעיף מתאים. אפשר לסגור, ולהשאיר „לפי התיאור”.";
    l.forEach(function (o) { var li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = o.textContent; if (o.selected) b.setAttribute("aria-current", "true");
      b.onclick = function () { pickCat(o.value); }; li.appendChild(b); $("cu").appendChild(li); });
    $("cu").scrollTop = 0;
  }
  function pickCat(v) { $("cat").value = v; paint(); history.back(); }
  function fit() { if (rich && $("cdlg").open && window.visualViewport) { $("cdlg").style.height = visualViewport.height + "px"; $("cdlg").style.top = visualViewport.offsetTop + "px"; } }   // המקלדת אינה מכסה את הרשימה
  if (rich) {
    $("cat").hidden = true; $("catb").hidden = false;
    $("catb").onclick = function () { $("cq").value = ""; drawCats(); history.pushState({ cats: 1 }, ""); $("cdlg").showModal(); fit(); var s = $("cu").querySelector("[aria-current]"); if (s) s.scrollIntoView({ block: "center" }); };
    window.addEventListener("popstate", function () { if ($("cdlg").open) { $("cdlg").close(); $("catb").focus({ preventScroll: true }); } });        // גם כפתור החזרה של הטלפון סוגר את הרשימה בלבד
    $("cx").onclick = function () { history.back(); }; $("cdlg").oncancel = function (ev) { ev.preventDefault(); history.back(); };
    $("cq").oninput = drawCats;
    $("cq").onkeydown = function (ev) { if (ev.key !== "Enter") return; ev.preventDefault(); var l = found(); if ($("cq").value.trim() && l.length === 1) pickCat(l[0].value); else $("cq").blur(); };
    if (window.visualViewport) { visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }
  }
  function good(d) { return d && [d.payers, d.methods, d.cats].every(Array.isArray) ? d : null; }
  var L = link();
  function start() {
    if (!L) return need("צריך לפתוח את הדף פעם אחת דרך הקישור האישי.");
    E = "https://script.google.com/macros/s/" + L[1] + "/exec";
    try { var c = good(JSON.parse(store.get("lists"))); if (c) show(c); } catch (x) { /* עוד לא נשמרו רשימות */ }
    fetch(E + "?api=1").then(function (r) { return r.json(); }).then(function (d) { if (!good(d)) throw 0; store.set("lists", JSON.stringify(d)); if (!busy && JSON.stringify(d) !== JSON.stringify(D)) show(d); })
      .catch(function () { if (!D) need("לא התקבלו הרשימות מגוגל. צריך לבדוק את החיבור לאינטרנט ולפתוח את הדף שוב."); });
  }
  function post(x, yes, no) {       // טקסט פשוט: כך הדפדפן שולח לגוגל בלי בקשת אישור מקדימה, שגוגל אינה עונה עליה
    fetch(E, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(x) }).then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok === true) yes(); else no(d && d.error || "תקלה לא ידועה."); }, function () { no(""); });
  }
  function two(n) { return ("0" + n).slice(-2); }
  function setDay(back) { var d = new Date(); d.setDate(d.getDate() - back); $("dd").value = two(d.getDate()); $("mm").value = two(d.getMonth() + 1); $("yy").value = d.getFullYear(); }
  setDay(0);
  $("today").onclick = function () { touched = false; setDay(0); }; $("yest").onclick = function () { touched = true; setDay(1); };
  ["dd", "mm", "yy"].forEach(function (k, i, all) { $(k).onfocus = function () { this.select(); };
    $(k).oninput = function () { touched = true; this.value = this.value.replace(/\D/g, ""); if (i < 2 && this.value.length === 2) $(all[i + 1]).focus(); }; });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !touched && !busy) setDay(0); });   // דף שנשאר פתוח מאתמול
  function amount() { var t = $("amount").value.replace(/[\s₪]/g, ""); if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(t)) t = t.replace(/,/g, ""); t = t.replace(/^(\d+),(\d{1,2})$/, "$1.$2"); return /^\d{1,7}(\.\d{1,2})?$/.test(t) && +t > 0 ? t : ""; }
  function date() { var y = +$("yy").value, m = +$("mm").value, d = +$("dd").value; if (y > 0 && y < 100) y += 2000; var x = new Date(y, m - 1, d);
    return y > 2000 && y < 2100 && x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d ? y + "-" + two(m) + "-" + two(d) : ""; }
  function err(k, t) { $("e-" + k).textContent = t; $("w-" + k).classList.toggle("bad", !!t); return !!t; }
  function fail(t) { $("dm").textContent = t; $("dlg").showModal(); }
  $("dc").onclick = function () { $("dlg").close(); };
  $("f").oninput = function () { if (!busy) { $("msg").textContent = ""; $("msg").className = ""; } };
  function done(n) { busy = false; $("save").disabled = false; $("save").textContent = "שמירה"; attempt = n; }
  $("f").onsubmit = function (ev) {
    ev.preventDefault(); if (busy) return;
    var x = { amount: amount(), method: val("method"), payer: val("payer"), desc: $("desc").value.trim(), date: date(), cat: $("cat").value };
    var bad = [["amount", !x.amount && "צריך לכתוב סכום, למשל 150 או 99.90"], ["method", !x.method && "צריך לבחור אמצעי תשלום"], ["payer", !x.payer && "צריך לבחור מי שילם"],
      ["desc", !x.desc && "צריך לכתוב על מה שולם"], ["date", !x.date && "התאריך אינו קיים"]].filter(function (q) { return err(q[0], q[1] || ""); });
    if (bad.length) { $("w-" + bad[0][0]).scrollIntoView({ block: "center" }); var q = $("w-" + bad[0][0]).querySelector("input"); q.focus({ preventScroll: true }); return; }
    var key = JSON.stringify(x); if (key !== sent) { id = newId(); sent = key; }        // ניסיון חוזר של אותו רישום אינו נשמר פעמיים
    x.id = id; busy = true; var n = ++attempt; $("save").disabled = true; $("save").textContent = "נשמר…"; $("msg").textContent = "";
    var timer = setTimeout(function () { if (n !== attempt) return; done(n + 1); fail("לא התקבל אישור מגוגל. ייתכן שאין חיבור לאינטרנט. הפרטים נשארו בדף, ואפשר ללחוץ שוב על „שמירה”. אותו רישום לא יישמר פעמיים."); }, 30000);
    post(x, function () {
      if (n !== attempt) return; clearTimeout(timer); done(n); sent = "";
      $("amount").value = ""; $("desc").value = ""; $("cat").value = ""; paint(); var r = document.querySelector("input[name=method]:checked"); if (r) r.checked = false; touched = false; setDay(0);
      $("msg").className = "ok"; $("msg").textContent = "נשמר: " + x.desc + ", " + x.amount + " ש״ח"; $("msg").scrollIntoView({ block: "nearest" });
    }, function (z) {
      if (n !== attempt) return; clearTimeout(timer); done(n); fail((z ? "גוגל דיווחה: " + z : "השמירה לא אושרה. ייתכן שאין חיבור לאינטרנט.") + " הפרטים נשארו בדף, ואפשר ללחוץ שוב על „שמירה”. אותו רישום לא יישמר פעמיים.");
    });
  };
  start();
})();
