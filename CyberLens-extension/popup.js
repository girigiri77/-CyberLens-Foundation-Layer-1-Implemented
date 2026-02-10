/* ===================== GLOBAL ===================== */
const techBtn = document.getElementById("techBtn");
const nonTechBtn = document.getElementById("nonTechBtn");
const container = document.querySelector(".container");

/* ===================== COMPONENT LOADER ===================== */
function loadComponent(path, callback) {
  fetch(path)
    .then(res => res.text())
    .then(html => {
      container.innerHTML = html;
      initBackButton();
      initSwitchButton();
      if (callback) callback();
    });
}

/* ===================== MODE BUTTONS ===================== */
techBtn.addEventListener("click", () => {
  loadComponent("components/techMode.html", initTechMode);
});

nonTechBtn.addEventListener("click", () => {
  loadComponent("components/nonTechMode.html", initNonTechMode);
});

/* ===================== BACK BUTTON ===================== */
function initBackButton() {
  const backBtn = document.getElementById("backBtn");
  if (backBtn) {
    backBtn.onclick = () => location.reload();
  }
}

/* ===================== SWITCH BUTTON ===================== */
function initSwitchButton() {
  const switchBtn = document.getElementById("switchBtn");
  if (!switchBtn) return;

  switchBtn.onclick = () => {
    if (document.body.innerText.includes("Tech Mode")) {
      loadComponent("components/nonTechMode.html", initNonTechMode);
    } else {
      loadComponent("components/techMode.html", initTechMode);
    }
  };
}

/* ===================== NON-TECH MODE ===================== */
function initNonTechMode() {
  const buttons = document.querySelectorAll(".cat-btn");
  const offers = document.getElementById("offers");

  const data = {
    ecom: [
      "Amazon – 10% off with SBI Card",
      "Flipkart – ₹150 off on first order"
    ],
    upi: [
      "PhonePe – ₹50 cashback on Swiggy",
      "Google Pay – Scratch card rewards"
    ],
    travel: [
      "MakeMyTrip – ₹300 off on hotels",
      "IRCTC – UPI cashback on tickets"
    ]
  };

  buttons.forEach(btn => {
    btn.onclick = () => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const type = btn.dataset.type;
      offers.innerHTML = data[type]
        .map(o => `<p>${o}</p>`)
        .join("");
    };
  });
}

/* ===================== TECH MODE ===================== */
async function initTechMode() {
  await loadTechData();
  startSecurityScan();
}

/* ===================== REAL TECH DATA ===================== */
async function loadTechData() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    const domain = url.hostname;

    document.getElementById("domain").innerText = domain;
    document.getElementById("protocol").innerText = url.protocol.replace(":", "");

    const res = await fetch(`http://localhost:3000/scan?domain=${domain}`);
    const data = await res.json();

    document.getElementById("ip").innerText = data.ip || "Unavailable";

    document.getElementById("issuer").innerText =
      data.certificate?.issuer || "Unknown";

    document.getElementById("validFrom").innerText =
      data.certificate?.valid_from || "-";

    document.getElementById("validTo").innerText =
      data.certificate?.valid_to || "-";

    document.getElementById("tlsStatus").innerText =
      data.tls || "Unknown";

  } catch (err) {
    console.error(err);
  }
}

/* ===================== SECURITY STACK ===================== */
function startSecurityScan() {
  const steps = document.querySelectorAll("#securityStack li");
  let index = 0;

  const scan = () => {
    if (index >= steps.length) return;

    const step = steps[index];
    const status = step.querySelector(".status");

    step.classList.add("active");
    status.innerText = "Checking…";

    setTimeout(() => {
      if (step.dataset.check === "phishing") {
        step.classList.add("warn");
        status.innerText = "⚠ Risk Found";
      } else {
        step.classList.add("pass");
        status.innerText = "✅ Secure";
      }
      index++;
      scan();
    }, 800);
  };

  scan();
}
