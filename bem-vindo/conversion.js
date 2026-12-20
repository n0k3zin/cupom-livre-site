(async () => {
  const cookie = name => document.cookie.split("; ").find(p => p.startsWith(name + "="))?.slice(name.length + 1);
  const id = new URLSearchParams(location.search).get("install_id");
  let consent;
  try { consent = localStorage.getItem("cl_ads_consent") || cookie("cl_ads_consent"); }
  catch { consent = cookie("cl_ads_consent"); }
  try {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id || "") || consent === "denied") return;
    const claim = async () => {
      const key = "cl_install_sent:" + id;
      try { if (localStorage.getItem(key)) return false; } catch {}
      let attribution = { source: "unknown" };
      if (consent === "granted") {
        attribution = { source: "webstore" };
        try { if (cookie("cl_attribution")) attribution = JSON.parse(decodeURIComponent(cookie("cl_attribution"))); } catch {}
      }
      // The site can be deployed before the bind endpoint. Keep a local
      // deduplication marker if that endpoint is not yet available.
      let accepted;
      try {
        const response = await fetch("https://feedback.cupomlivre.net/bind", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ install_id: id, attribution }), signal: AbortSignal.timeout(3000)
        });
        if (response.ok) accepted = (await response.json()).claimed === true;
        else if (response.status !== 404) return false;
      } catch {}
      if (accepted === false) return false;
      try { localStorage.setItem(key, "1"); } catch { if (accepted !== true) return false; }
      return true;
    };
    const accepted = navigator.locks
      ? await navigator.locks.request("cl-install-" + id, claim)
      : await claim();
    if (!accepted) return;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    const state = consent === "granted" ? "granted" : "denied";
    gtag("consent", "default", { ad_storage: state, ad_user_data: state,
      ad_personalization: "denied", analytics_storage: "denied" });
    if (state === "denied") gtag("set", "ads_data_redaction", true);
    gtag("js", new Date());
    gtag("config", "AW-18251194391");
    const event = { send_to: "AW-18251194391/B-XECIDXr9AdEJfA7P5D",
      event_callback: () => window.close(), event_timeout: 3000 };
    if (state === "granted") event.transaction_id = id;
    gtag("event", "conversion", event);
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=AW-18251194391";
    tag.onerror = () => window.close();
    document.head.appendChild(tag);
    setTimeout(() => window.close(), 5000);
  } catch {} finally {
    if (!document.querySelector('script[src*="googletagmanager"]')) window.close();
  }
})();
