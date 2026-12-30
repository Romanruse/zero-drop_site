/* The waitlist form. Emails go straight to Kit, which stores the list and sends the emails. */
(() => {
  const form = document.getElementById("waitlist-form");
  const box = document.getElementById("waitlist-box");
  const note = document.getElementById("waitlist-note");
  const button = form.querySelector("button");
  const id = window.ZERO.kitForm;
  const say = (text) => { note.textContent = text; note.hidden = false; };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    if (!id) { say("This is a preview, so signups aren't turned on yet. Your email was not saved."); return; }
    const data = new FormData(form);
    const done = () => {
      box.innerHTML = "";
      const p = document.createElement("p");
      p.className = "text-[20px] font-bold leading-[1.3] tracking-[-0.02em]";
      p.textContent = "Almost done. Check your email and tap the button to confirm your spot.";
      box.append(p);
    };
    if (data.get("company")) { done(); return; } // only bots fill in the hidden box
    const body = new FormData();
    body.set("email_address", data.get("email_address").trim().toLowerCase());
    button.disabled = true; button.textContent = "Joining…"; note.hidden = true;
    try {
      const r = await fetch(`https://app.kit.com/forms/${id}/subscriptions`, { method: "POST", body, headers: { Accept: "application/json" } });
      const out = await r.json();
      // Kit sometimes asks for a quick "are you human" check on its own page first.
      if (out.status === "quarantined" && /^https:\/\/([\w-]+\.)?(kit|convertkit)\.com\//.test(out.url || "")) { location.href = out.url; return; }
      if (!r.ok || out.status !== "success") throw new Error("not saved");
      done();
    } catch {
      say("That didn't go through, so you're not on the list yet. Please try again.");
    }
    button.disabled = false; button.textContent = "Join the waitlist";
  });
})();
