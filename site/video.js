/* The stunt video. Your own clips from config.js play one after another. With none set, it cuts
   between short moments of wide partner stunts on YouTube; nothing is downloaded. */
(() => {
  const root = document.getElementById("stunts");
  const credit = document.getElementById("credit");
  const clips = window.ZERO.clips;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  if (clips.length) {
    const v = document.createElement("video");
    Object.assign(v, { muted: true, autoplay: true, playsInline: true, className: "absolute inset-0 h-full w-full object-cover" });
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    let n = 0;
    const show = () => { v.src = clips[n]; v.play().catch(() => {}); };
    v.onended = () => { n = (n + 1) % clips.length; show(); };
    root.append(v); show();
    return;
  }

  const SOURCES = { a: "ucIttR7_RI8", b: "w2i73q2_RbA", c: "et5Dd0WHZo4" };
  // [source, start second, length]; each one was checked so the flyer is up the whole time.
  const CUTS = [["a", 25, 6], ["c", 32, 5], ["b", 16, 4], ["c", 26, 3], ["a", 37, 4], ["c", 40, 5],
                ["b", 32, 5], ["a", 44, 5], ["c", 47, 4], ["b", 51, 4], ["a", 53, 4], ["c", 56, 6]];
  const PRE = 1.5;      // seconds the next clip rolls hidden, so it is already moving when it shows
  const HANDOVER = 0.7; // cut this long before a window ends, about what the swap takes to show

  window.onYouTubeIframeAPIReady = () => {
    const YT = window.YT, keys = Object.keys(SOURCES);
    const players = {}, layers = {}, started = {}, bad = {};
    let index = 0, cur = null, old = null, swapAt = 0, pre = null, lastT = -1;
    const since = Date.now();
    const stuck = (on) => root.classList.toggle("pointer-events-none", !on);

    const fit = () => {
      const W = root.clientWidth, H = root.clientHeight;
      const h = Math.max(H, W * 9 / 16), w = h * 16 / 9;
      const pad = Math.max(70, h * 0.12); // YouTube's title and logo land in this strip, outside the window
      keys.forEach((k) => {
        const f = layers[k].querySelector("iframe");
        if (!f) return;
        f.title = "Partner stunt clip";
        f.style.cssText = `position:absolute;border:0;max-width:none;width:${w}px;height:${h + 2 * pad}px;` +
          `left:${(W - w) / 2}px;top:${(H - h) / 2 - pad}px;clip-path:inset(${pad}px 0)`;
      });
    };
    const reveal = (k, on) => { layers[k].style.opacity = on ? "1" : "0"; layers[k].style.zIndex = on ? "1" : "0"; };

    keys.forEach((key) => {
      const layer = document.createElement("div"), slot = document.createElement("div");
      layer.style.cssText = "position:absolute;inset:0;opacity:0;transition:opacity .4s";
      layer.append(slot); root.append(layer); layers[key] = layer;
      players[key] = new YT.Player(slot, {
        videoId: SOURCES[key], host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, playsinline: 1, rel: 0,
                      iv_load_policy: 3, cc_load_policy: 0, start: CUTS.find((c) => c[0] === key)[1] },
        events: { onReady: (e) => { e.target.mute(); fit(); }, onError: () => { bad[key] = 1; } },
      });
    });
    new ResizeObserver(fit).observe(root);

    const stateOf = (k) => (players[k].getPlayerState ? players[k].getPlayerState() : null);
    const next = () => {
      for (const same of [false, true]) for (let j = 1; j <= CUTS.length; j++) {
        const n = (index + j) % CUTS.length, key = CUTS[n][0];
        if ((key === cur) === same && started[key] && !bad[key]) return n;
      }
      return -1;
    };
    const finishSwap = () => {
      reveal(cur, true);
      if (old) { const o = old; reveal(o, false); setTimeout(() => { if (o !== cur) players[o].pauseVideo(); }, 450); }
      old = null;
    };
    const show = (n) => {
      const [key, start] = CUTS[n];
      stuck(false); credit.hidden = false;
      if (!(pre && pre.n === n)) players[key].seekTo(start, true);
      players[key].playVideo();
      pre = null; lastT = -1; index = n;
      if (key === cur) return;
      if (old) finishSwap();
      old = cur; cur = key; swapAt = Date.now();
      if (!old) finishSwap();
    };

    setInterval(() => {
      // Hidden players run through any YouTube ad first, then wait at their next start point.
      keys.forEach((key) => {
        if (key === cur || key === old || bad[key]) return;
        const s = stateOf(key);
        if (s === null) return;
        if (!started[key]) {
          if (s === 1) { started[key] = 1; players[key].seekTo(CUTS.find((c) => c[0] === key)[1], true); players[key].pauseVideo(); }
          else if (s !== 3) players[key].playVideo();
        } else if (pre && pre.key === key && s !== 1 && s !== 3) players[key].playVideo();
      });
      if (!cur) {
        const first = CUTS.findIndex((c) => started[c[0]]);
        if (first >= 0) show(first);
        else if (Date.now() - since > 5000 && !bad.a && stateOf("a") !== null && stateOf("a") !== 3) {
          reveal("a", true); stuck(true); // autoplay is blocked (iPhone Low Power Mode): offer YouTube's own button
        }
        return;
      }
      const p = players[cur], s = p.getPlayerState(), t = p.getCurrentTime();
      const [, start, length] = CUTS[index], end = start + length - HANDOVER;
      if (s === 2 || s === 5 || s === -1) p.playVideo();
      if (old) {
        const moving = s === 1 && t >= start - 0.05 && lastT >= 0 && t > lastT;
        lastT = t;
        if (moving || Date.now() - swapAt > 3500) finishSwap();
        return;
      }
      if (s === 1 && !pre && end - t <= PRE) {
        const n = next();
        if (n >= 0 && CUTS[n][0] !== cur) {
          const key = CUTS[n][0];
          players[key].seekTo(Math.max(0, CUTS[n][1] - PRE), true);
          players[key].playVideo();
          pre = { n, key };
        }
      }
      if (s === 0 || (s === 1 && t >= end)) { const n = pre ? pre.n : next(); if (n >= 0) show(n); }
    }, 250);
  };
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  document.head.append(s);
})();
