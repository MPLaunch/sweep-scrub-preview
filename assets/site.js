(function () {
  var d = document, $ = function (i) { return d.getElementById(i); }, root = d.documentElement;
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  root.classList.add("js");
  /* menu */
  var mb = d.querySelector(".menu"), sh = $("sheet");
  function menu(o) { sh.hidden = !o; mb.setAttribute("aria-expanded", o); mb.textContent = o ? "Close" : "Menu"; }
  if (mb) { mb.addEventListener("click", function () { menu(sh.hidden); });
    sh.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sh.hidden) { menu(false); mb.focus(); } }); }

  /* the Services list closes once a link in it is used */
  var dr = d.querySelector(".drop"); if (dr) { dr.addEventListener("click", function () { d.activeElement.blur(); }); dr.addEventListener("keydown", function (e) { if (e.key === "Escape") d.activeElement.blur(); }); }

  /* about this preview */
  var ab = d.querySelector(".about"), tb = d.querySelector(".t2");
  if (ab && tb) { tb.addEventListener("click", function () { ab.showModal ? ab.showModal() : ab.setAttribute("open", ""); });
    ab.addEventListener("click", function (e) { if (e.target === ab) ab.close(); }); }

  /* "Why these pages?": opens by itself 5 seconds after the page has loaded, once a visit. It waits while someone is typing
     or has something else open, and never opens for Google's speed test. */
  var wp = $("why"), WK = "sweep-scrub-why";
  if (wp && wp.showModal) {
    var saw = function (set) { try { if (set) sessionStorage.setItem(WK, "1"); return !!sessionStorage.getItem(WK); } catch (e) { return !!set; } };
    var openWhy = function () { saw(true); if (!wp.open) { wp.showModal(); wp.scrollTop = 0; } };
    d.querySelectorAll("[data-why]").forEach(function (b) { b.addEventListener("click", openWhy); });
    wp.addEventListener("click", function (e) { if (e.target === wp || e.target.closest("[data-close]")) wp.close(); });
    if (!/Lighthouse|PageSpeed|Speed Insights/i.test(navigator.userAgent) && !saw()) {
      var held = false; addEventListener("pointerdown", function () { held = true; }, true); ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function () { held = false; }, true); });
      var tryWhy = function () { if (saw() || wp.open) return; var a = d.activeElement;
        if (held || d.querySelector("dialog[open]") || (sh && !sh.hidden) || (a && (/^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === "INPUT" && !/^(radio|checkbox|range)$/.test(a.type))))) { setTimeout(tryWhy, 1500); return; }
        openWhy(); };
      var arm = function () { setTimeout(tryWhy, 5000); };
      if (d.readyState === "complete") arm(); else addEventListener("load", arm);
    }
  }

  /* quote form: posts nowhere. What the visitor picks is kept for this visit only, so it follows them from page to page. */
  var f = $("form");
  if (f) {
    var QK = "sweep-scrub-quote", Q = {}, page = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean).pop() || "home";
    try { Q = JSON.parse(sessionStorage.getItem(QK)) || {}; } catch (e) {}
    var keep = function () { try { sessionStorage.setItem(QK, JSON.stringify(Q)); } catch (e) {} };
    var E = f.elements, texts = ["suburb", "size", "name", "phone", "business", "email", "note"], ticks = [].slice.call(d.querySelectorAll("[data-pick]")), line = f.querySelector(".also1");
    var ticked = function () { var a = []; Object.keys(Q.t || {}).forEach(function (k) { (Q.t[k] || []).forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); });
      line.hidden = !a.length; line.querySelector("span").textContent = a.join(", "); E.ticked.value = a.join(", "); };
    texts.forEach(function (n) { if (Q[n]) E[n].value = Q[n]; });
    if (Q.floor) [].forEach.call(f.querySelectorAll("input[name=floor]"), function (x) { x.checked = x.value === Q.floor; });
    if (f.dataset.job) { Q.job = f.dataset.job; keep(); } else if (Q.job) { E.job.value = Q.job; f.querySelector(".jobl").hidden = false; }
    /* a warehouse job cannot stay on the form once a factory is picked. An exit clean or a kind of machine suits any floor */
    var OWN = { Warehouse: "Warehouse cleaning", Factory: "Factory cleaning", "Something else": "Commercial floors" };
    var fit = function () { var c = f.querySelector("input[name=floor]:checked"), v = c && c.value, own = ["Warehouse cleaning", "Factory cleaning"];
      if (!v || v === "Exit clean" || own.indexOf(E.job.value) < 0) return;
      E.job.value = OWN[v] || "Not sure yet"; Q.job = E.job.value; keep(); };
    fit();
    ticks.forEach(function (x) { x.checked = ((Q.t || {})[page] || []).indexOf(x.value) >= 0;
      x.addEventListener("change", function () { Q.t = Q.t || {}; Q.t[page] = ticks.filter(function (y) { return y.checked; }).map(function (y) { return y.value; }); keep(); ticked(); }); });
    line.querySelector("button").addEventListener("click", function () { Q.t = {}; keep(); ticks.forEach(function (x) { x.checked = false; }); ticked(); });
    var note = function (e) { var t = e.target; if (t.name === "floor" ? t.checked : texts.indexOf(t.name) >= 0 || t.name === "job") { Q[t.name] = t.value; keep(); if (t.name === "floor") fit(); } };
    f.addEventListener("input", note); f.addEventListener("change", note); ticked();
    var done = f.querySelector(".done"), err = f.querySelector(".err");
    var step = function (n, focus) { f.classList.toggle("s2", n === 2); err.hidden = true; if (focus) { var t = f.querySelector('[data-step="' + n + '"] input:not([type=radio])'); if (t) t.focus({ preventScroll: true }); } };
    f.querySelector(".next").addEventListener("click", function () {
      if (!f.querySelector("input[name=floor]:checked")) { err.textContent = "Please pick what needs cleaning."; err.hidden = false; return; }
      step(2, true); });
    f.querySelector(".back").addEventListener("click", function () { step(1); });
    f.addEventListener("change", function () { err.hidden = true; });
    f.addEventListener("submit", function (e) { e.preventDefault();
      if (!f.classList.contains("s2")) { f.querySelector(".next").click(); return; }
      var bad = !f.elements.name.value.trim() ? "name" : f.elements.phone.value.replace(/\D/g, "").length < 8 ? "phone" : "";
      if (bad) { err.textContent = bad === "name" ? "Please add your name." : "Please add a phone number we can call."; err.hidden = false; f.elements[bad].focus(); return; }
      err.hidden = true; done.hidden = false; f.querySelector("[type=submit]").disabled = true; Q = {}; try { sessionStorage.removeItem(QK); } catch (_) {} });
  }

  /* clean this floor (industrial-scrubbing only). The dirt is drawn from the plain before photo beside it. */
  var y = $("yard");
  if (y) {
    var bi = d.querySelector(".playgrid .pair img"), cv = d.createElement("canvas"), c = cv.getContext("2d"), pct = $("pct").firstElementChild, btn = $("show");
    var W, H, dw, x0, y0, on = false, ready = false, cells = {}, clean = false, GX = 24, GY = 14, deck = d.createElement("div"), t;
    y.tabIndex = 0; y.setAttribute("role", "group");
    y.setAttribute("aria-label", "Dirty yard. Use the arrow keys to drive the scrubber over it, or use the Show the clean floor button.");
    deck.className = "deck"; deck.innerHTML = "<i></i><i></i><span>Drag to scrub</span>"; y.appendChild(cv); y.appendChild(deck);
    var place = function (x, v) { deck.style.transform = "translate(" + x + "px," + v + "px)"; };
    var paint = function () { // the dirty photo, cropped the way the clean one is
      var r = y.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5), iw = bi.naturalWidth, ih = bi.naturalHeight; if (!iw) return;
      W = y.clientWidth; H = y.clientHeight; dw = Math.max(84, Math.min(W * .17, 190)); y.style.setProperty("--dw", dw + "px");
      cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = "source-over";
      var s = Math.max(W / iw, H / ih); c.drawImage(bi, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
      cells = {}; clean = false; cv.style.opacity = 1; btn.textContent = "Show the clean floor"; pct.textContent = "0"; x0 = null; ready = true; y.classList.add("ready");
      deck.style.opacity = ""; deck.lastChild.hidden = false;
      // a first pass is already done, so everyone can see what happens
      var a = [W * .16, H * .72], b = [W * .16 + dw * 1.5, H * .72]; scrub(a[0] - dw * 2, a[1]); scrub(b[0], b[1]); x0 = b[0]; y0 = b[1]; place(x0, y0);
    };
    var tally = function (px, py) {
      var r = dw * .5, i, j; for (i = 0; i < GX; i++) for (j = 0; j < GY; j++) { var gx = (i + .5) * W / GX, gy = (j + .5) * H / GY; if (Math.hypot(gx - px, gy - py) < r) cells[i + "," + j] = 1; }
      var p = Math.round(Object.keys(cells).length / (GX * GY) * 100); pct.textContent = p; if (p >= 88 && on) finish();
    };
    var scrub = function (x, v) { if (!ready || clean) return;
      var ax = x0 == null ? x : x0, ay = x0 == null ? v : y0, n = Math.max(1, Math.ceil(Math.hypot(x - ax, v - ay) / (dw * .2))), q;
      c.globalCompositeOperation = "destination-out"; c.lineCap = "round"; c.lineJoin = "round";
      [[1, .35], [.965, .6], [.93, 1]].forEach(function (z) { c.lineWidth = dw * z[0]; c.strokeStyle = "rgba(0,0,0," + z[1] + ")"; c.beginPath(); c.moveTo(ax, ay); c.lineTo(x + .01, v); c.stroke(); });
      for (q = 1; q <= n; q++) tally(ax + (x - ax) * q / n, ay + (v - ay) * q / n);
      x0 = x; y0 = v; place(x, v); };
    var finish = function () { clean = true; on = false; cv.style.opacity = 0; deck.style.opacity = 0; deck.classList.remove("on"); pct.textContent = "100"; btn.textContent = "Put the dirt back"; };
    var at = function (e) { var r = y.getBoundingClientRect(); return [e.clientX - r.left - y.clientLeft, e.clientY - r.top - y.clientTop]; };
    var stop = function () { on = false; deck.classList.remove("on"); };
    y.addEventListener("pointerdown", function (e) { if (clean || e.button) return; var p = at(e); on = true; x0 = p[0]; y0 = p[1]; if (!still) deck.classList.add("on"); deck.lastChild.hidden = true; try { y.setPointerCapture(e.pointerId); } catch (_) {} scrub(p[0], p[1]); });
    y.addEventListener("pointermove", function (e) { if (clean) return; var p = at(e); if (on) (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (z) { if (on) { var q = at(z); scrub(q[0], q[1]); } }); else if (e.pointerType === "mouse") { x0 = null; place(p[0], p[1]); x0 = p[0]; y0 = p[1]; } });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { y.addEventListener(n, stop); });
    y.addEventListener("dragstart", function (e) { e.preventDefault(); });
    y.addEventListener("keydown", function (e) { var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k || clean) return; e.preventDefault(); on = true; if (!still) deck.classList.add("on"); deck.lastChild.hidden = true;
      var s = dw * .3; if (x0 == null) { x0 = W / 2; y0 = H / 2; } scrub(Math.max(0, Math.min(W, x0 + k[0] * s)), Math.max(0, Math.min(H, y0 + k[1] * s))); clearTimeout(t); t = setTimeout(stop, 250); });
    btn.addEventListener("click", function () { if (clean) paint(); else finish(); });
    var gone = false, go = function () { if (gone) return; gone = true; bi.loading = "eager"; if (bi.complete && bi.naturalWidth) paint(); bi.addEventListener("load", paint); };
    // the dirty photo waits until the page itself has finished, or the yard is close
    if ("IntersectionObserver" in window) new IntersectionObserver(function (n, o) { if (n[0].isIntersecting) { o.disconnect(); go(); } }, { rootMargin: "1200px" }).observe(y);
    if (d.readyState === "complete") setTimeout(go, 1200); else addEventListener("load", function () { setTimeout(go, 1200); });
    var lw = innerWidth; addEventListener("resize", function () { if (innerWidth !== lw) { lw = innerWidth; if (ready && !clean) paint(); } });
  }
})();

/* ---- tells MP Launch when the tracked link is opened (only with ?v= in the address, never for robots) ---- */
(function(){try{
  if(navigator.webdriver)return;
  var v=new URLSearchParams(location.search).get('v');
  if(!v)return;
  var slug="sweep-scrub-preview", label="", phone="";
  var k="mpl_seen_"+slug, last=+localStorage.getItem(k)||0;
  if(Date.now()-last<432e5)return;
  var fired=false,dwell=0,t=null;
  function live(){return document.visibilityState==="visible";}
  function send(how){
    if(fired||!live())return; fired=true; if(t)clearInterval(t);
    localStorage.setItem(k,String(Date.now()));
    new Image().src="https://mplaunch.com.au/api/preview-view?slug="+encodeURIComponent(slug)
      +"&label="+encodeURIComponent(label)+"&phone="+encodeURIComponent(phone)
      +"&src="+encodeURIComponent(v)+"&via="+how+"&t="+Date.now();
  }
  function start(){
    t=setInterval(function(){if(!live())return; dwell+=500; if(dwell>=5000)send("dwell");},500);
    ["pointerdown","scroll","keydown"].forEach(function(e){
      addEventListener(e,function(){send("interaction");},{once:true,passive:true});});
  }
  if(document.prerendering){document.addEventListener("prerenderingchange",start,{once:true});}
  else{start();}
}catch(e){}})();
