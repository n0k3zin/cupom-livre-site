(() => {
  const cookie = name => document.cookie.split("; ").find(p => p.startsWith(name + "="))?.slice(name.length + 1);
  let consent;
  try { consent = localStorage.getItem("cl_ads_consent") || cookie("cl_ads_consent"); }
  catch { consent = cookie("cl_ads_consent"); }
  if (consent === "denied") {
    document.cookie = "cl_attribution=; Max-Age=0; Path=/; Secure; SameSite=Lax";
    return;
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
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const state = consent === "granted" ? "granted" : "denied";
  gtag("consent", "default", { ad_storage: state, ad_user_data: state,
    ad_personalization: "denied", analytics_storage: "denied" });
  if (state === "denied") gtag("set", "ads_data_redaction", true);
  gtag("js", new Date());
  gtag("config", "AW-18251194391");
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=AW-18251194391";
  document.head.appendChild(tag);
})();
