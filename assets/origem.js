// A ficha da loja recebe apenas marcadores de campanha, sem IDs de pessoas ou cliques.
(() => {
  const params = new URLSearchParams(location.search);
  const source = params.get("utm_source")?.toLowerCase();
  const medium = params.get("utm_medium")?.toLowerCase();
  const paid = ["gclid", "wbraid", "gbraid"].some(k => /^[\w-]{1,256}$/.test(params.get(k) || "")) ||
    (source === "google" && ["cpc","ppc","paidsearch"].includes(medium));
  const campaigns = {
    ml: "24279270897", generica: "24305329388", shopee: "24284733737", aliexpress: "24290471935"
  };
  const campaign = params.get("campanha") || params.get("utm_campaign") || "";
  const code = Object.hasOwn(campaigns, campaign) ? campaigns[campaign] : null;
  const label = /^cl_[0-9]{6,15}_[0-9]{6,15}_[0-9]{6,15}$/.test(campaign)
    ? campaign : code ? "cl_" + code : "cl_sem_campanha";
  for (const link of document.querySelectorAll('a[href^="https://chromewebstore.google.com/detail/cupom-livre/"]')) {
    const url = new URL(link.href);
    if (paid) {
      url.search = new URLSearchParams({utm_source:"google", utm_medium:"cpc", utm_campaign:label + "_site"});
    } else if (medium && ["cpc","ppc","paidsearch","paid","paid_social"].includes(medium)) {
      url.search = new URLSearchParams({utm_source:"cupomlivre.net", utm_medium:"paid", utm_campaign:"outros_pagos"});
    }
    link.href = url.href;
  }
})();
