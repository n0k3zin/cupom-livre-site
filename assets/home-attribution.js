(() => {
  const cookie = name => document.cookie.split("; ").find(p => p.startsWith(name + "="))?.slice(name.length + 1);
  const readConsent = () => {
    try { return localStorage.getItem("cl_ads_consent") || cookie("cl_ads_consent"); }
    catch { return cookie("cl_ads_consent"); }
  };
  const attribution = {};
  for (const [key, value] of new URLSearchParams(location.search)) {
    if (/^(gclid|wbraid|gbraid|campaign|campanha|utm_[a-z0-9_]{1,40})$/.test(key) && value && value.length <= 256)
      attribution[key] = value;
  }
  const paid = data => ["gclid", "wbraid", "gbraid"].some(key => data[key]) ||
    ["cpc", "ppc", "paidsearch", "paid", "paid_social"].includes(data.utm_medium?.toLowerCase());
  function saveAttribution() {
    let previous = {};
    try { previous = JSON.parse(decodeURIComponent(cookie("cl_attribution") || "{}")) || {}; }
    catch { /* Invalid cookie is ignored. */ }
    const data = !paid(attribution) && paid(previous) ? previous : { ...attribution, source: "site" };
    const encoded = encodeURIComponent(JSON.stringify(data));
    if (encoded.length <= 3500)
      document.cookie = "cl_attribution=" + encoded + "; Max-Age=2592000; Path=/; Secure; SameSite=Lax";
  }

  const initialConsent = readConsent();
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  let loaded = false;
  function sync(state, update) {
    gtag("consent", update ? "update" : "default", {
      ad_storage: state, ad_user_data: state,
      ad_personalization: "denied", analytics_storage: "denied"
    });
    gtag("set", "ads_data_redaction", state === "denied");
    if (state === "denied" || loaded) return;
    loaded = true;
    gtag("js", new Date());
    gtag("config", "AW-18251194391");
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=AW-18251194391";
    document.head.appendChild(tag);
  }

  if (initialConsent === "granted") saveAttribution();
  sync(initialConsent === "granted" ? "granted" : "denied", false);

  for (const link of document.querySelectorAll('a[href^="https://chromewebstore.google.com/detail/cupom-livre/"]')) {
    link.addEventListener("click", () => {
      if (initialConsent === "denied" || readConsent() === "denied") return;
      try { localStorage.setItem("cl_ads_consent", "granted"); }
      catch { document.cookie = "cl_ads_consent=granted; Path=/; Secure; SameSite=Lax"; }
      saveAttribution();
      sync("granted", true);
    });
  }
})();
