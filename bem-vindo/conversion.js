(async () => {
  const cookie = name => document.cookie.split("; ").find(p => p.startsWith(name + "="))?.slice(name.length + 1);
  const id = new URLSearchParams(location.search).get("install_id");
  let consent;
  try { consent = localStorage.getItem("cl_ads_consent") || cookie("cl_ads_consent"); }
  catch { consent = cookie("cl_ads_consent"); }
  try {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id || "") || consent === "denied") return;
    const key = "cl_install_sent:" + id;
    try { if (localStorage.getItem(key)) return; } catch {}
    let attribution = { source: "unknown" };
    if (consent === "granted") {
      attribution = { source: "webstore" };
      try { if (cookie("cl_attribution")) attribution = JSON.parse(decodeURIComponent(cookie("cl_attribution"))); } catch {}
    }
    const sendToGoogle = async () => {
      try { if (localStorage.getItem(key)) return false; } catch {}
      window.dataLayer = window.dataLayer || [];
      function gtag() { window.dataLayer.push(arguments); }
      const state = consent === "granted" ? "granted" : "denied";
      gtag("consent", "default", { ad_storage: state, ad_user_data: state,
        ad_personalization: "denied", analytics_storage: "denied" });
      if (state === "denied") gtag("set", "ads_data_redaction", true);
      gtag("js", new Date());
      gtag("config", "AW-18251194391");
      return await new Promise(resolve => {
        let settled = false;
        const event = { send_to: "AW-18251194391/B-XECIDXr9AdEJfA7P5D",
          event_callback: () => {
            if (settled) return;
            settled = true;
            try { localStorage.setItem(key, "1"); } catch {}
            resolve(true);
          }, event_timeout: 3000 };
        if (state === "granted") event.transaction_id = id;
        gtag("event", "conversion", event);
        const tag = document.createElement("script");
        tag.async = true;
        tag.src = "https://www.googletagmanager.com/gtag/js?id=AW-18251194391";
        tag.onerror = () => { if (settled) return; settled = true; resolve(false); };
        document.head.appendChild(tag);
        // Notify Google first; register attribution afterwards, without waiting for it.
        try {
          fetch("https://feedback.cupomlivre.net/bind", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ install_id: id, attribution }), signal: AbortSignal.timeout(3000)
          }).catch(() => {});
        } catch {}
        setTimeout(() => { if (settled) return; settled = true; resolve(false); }, 5000);
      });
    };
    const accepted = navigator.locks
      ? await navigator.locks.request("cl-install-" + id, sendToGoogle)
      : await sendToGoogle();
    if (!accepted) return;
  } catch {} finally {
    window.close();
  }
})();
