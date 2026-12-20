(() => {
  const cookie = name => document.cookie.split("; ").find(p => p.startsWith(name + "="))?.slice(name.length + 1);
  let consent;
  try { consent = localStorage.getItem("cl_ads_consent") || cookie("cl_ads_consent"); }
  catch { consent = cookie("cl_ads_consent"); }
  const choice = document.getElementById("measurement");
  choice.value = ["granted", "denied"].includes(consent) ? consent : "";
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  let loaded = false;
  function sync(update) {
    if (consent !== "granted") {
      document.cookie = "cl_attribution=; Max-Age=0; Path=/; Secure; SameSite=Lax";
    }
    if (consent === "granted") {
      const attribution = {};
      for (const [key, value] of new URLSearchParams(location.search)) {
        if (/^(gclid|wbraid|gbraid|campaign|campanha|utm_[a-z0-9_]{1,40})$/.test(key) && value && value.length <= 256)
          attribution[key] = value;
      }
      if (Object.keys(attribution).length || !cookie("cl_attribution")) {
        attribution.source = "site";
        const encoded = encodeURIComponent(JSON.stringify(attribution));
        if (encoded.length <= 3500)
          document.cookie = "cl_attribution=" + encoded + "; Max-Age=2592000; Path=/; Secure; SameSite=Lax";
      }
    }
    const state = consent === "granted" ? "granted" : "denied";
    gtag("consent", update ? "update" : "default", {
      ad_storage: state, ad_user_data: state,
      ad_personalization: "denied", analytics_storage: "denied"
    });
    gtag("set", "ads_data_redaction", state === "denied");
    if (consent === "denied" || loaded) return;
    loaded = true;
    gtag("js", new Date());
    gtag("config", "AW-18251194391");
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=AW-18251194391";
    document.head.appendChild(tag);
  }
  choice.addEventListener("change", () => {
    consent = choice.value;
    try {
      if (consent) localStorage.setItem("cl_ads_consent", consent);
      else localStorage.removeItem("cl_ads_consent");
      document.cookie = "cl_ads_consent=; Max-Age=0; Path=/; Secure; SameSite=Lax";
    } catch {
      document.cookie = "cl_ads_consent=" + consent + "; Path=/; Secure; SameSite=Lax";
    }
    sync(true);
  });
  sync(false);
})();
