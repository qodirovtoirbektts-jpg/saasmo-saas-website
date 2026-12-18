/**
 * SAASMO — Modern SaaS Website Design
 * Interactive Controller & Dynamic Calculations
 */

// State
let isAnnualBilling = true;

// Pricing Model
const PRICING_DATA = {
  starter: { monthly: 49, annual: 37 },
  growth: { monthly: 149, annual: 112 },
  enterprise: { monthly: 499, annual: 375 }
};

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initPricingToggle();
  initRoiCalculator();
  initSandboxTabs();
  initFaqAccordion();
  initModals();
  initAiTerminalSimulation();
});

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('saasmo_theme') || 'dark';
  setTheme(savedTheme);

  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme-val');
      setTheme(theme);
    });
  });
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('saasmo_theme', theme);

  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-theme-val') === theme);
  });
}

// Pricing Toggle (Monthly vs Annual)
function initPricingToggle() {
  const toggleSwitch = document.getElementById('billingToggle');
  if (!toggleSwitch) return;

  toggleSwitch.addEventListener('click', () => {
    isAnnualBilling = !isAnnualBilling;
    toggleSwitch.classList.toggle('annual', isAnnualBilling);
    updatePricingCards();
  });

  updatePricingCards();
}

function updatePricingCards() {
  const mode = isAnnualBilling ? 'annual' : 'monthly';
  const periodLabel = isAnnualBilling ? '/ month (billed annually)' : '/ month (billed monthly)';

  document.getElementById('priceStarter').textContent = `$${PRICING_DATA.starter[mode]}`;
  document.getElementById('priceGrowth').textContent = `$${PRICING_DATA.growth[mode]}`;
  document.getElementById('priceEnterprise').textContent = `$${PRICING_DATA.enterprise[mode]}`;

  document.querySelectorAll('.price-period').forEach(el => {
    el.textContent = periodLabel;
  });
}

// Interactive SaaS ROI & Churn Calculator
function initRoiCalculator() {
  const mrrInput = document.getElementById('calcMrr');
  const churnInput = document.getElementById('calcChurn');
  const arpuInput = document.getElementById('calcArpu');

  if (!mrrInput) return;

  [mrrInput, churnInput, arpuInput].forEach(elem => {
    elem.addEventListener('input', calculateRoi);
  });

  calculateRoi();
}

function calculateRoi() {
  const mrr = parseFloat(document.getElementById('calcMrr').value) || 120000;
  const churnRate = (parseFloat(document.getElementById('calcChurn').value) || 4.5) / 100;
  const teamSize = parseInt(document.getElementById('calcArpu').value, 10) || 15;

  // Update visual slider values
  document.getElementById('valMrr').textContent = `$${mrr.toLocaleString()}`;
  document.getElementById('valChurn').textContent = `${(churnRate * 100).toFixed(1)}%`;
  document.getElementById('valArpu').textContent = `${teamSize} Seats`;

  // Financial model: Saasmo reduces churn by average 38%
  const monthlyRevenueLostToChurn = mrr * churnRate;
  const monthlySaved = monthlyRevenueLostToChurn * 0.38;
  const annualSaved = monthlySaved * 12;

  // Saasmo annual cost (Growth plan $1,344/yr)
  const annualSaasCost = 1344;
  const roiMultiplier = Math.round((annualSaved / annualSaasCost) * 10) / 10;
  const paybackDays = Math.max(1, Math.round((annualSaasCost / (monthlySaved / 30))));

  document.getElementById('roiAnnualSaved').textContent = `$${Math.round(annualSaved).toLocaleString()}`;
  document.getElementById('roiMonthlyRetained').textContent = `+$${Math.round(monthlySaved).toLocaleString()}/mo`;
  document.getElementById('roiMultiplier').textContent = `${roiMultiplier}x ROI`;
  document.getElementById('roiPayback').textContent = `${paybackDays} Days`;
}

// Sandbox Feature Tabs
function initSandboxTabs() {
  document.querySelectorAll('.sandbox-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sandbox-tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.sandbox-content').forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const target = document.getElementById(btn.getAttribute('data-tab'));
      if (target) {
        target.classList.add('active');
      }
    });
  });

  // Interactive Prompt Buttons
  document.querySelectorAll('.prompt-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const prompt = pill.getAttribute('data-prompt');
      const terminal = document.getElementById('aiTerminalOutput');
      if (!terminal) return;

      terminal.innerHTML = `
        <span style="color: #6366f1;">> query:</span> "${prompt}"<br>
        <span style="color: #10b981;">✔ [AI Copilot]:</span> Analyzing 48,290 telemetry events across Stripe, Segment, and Mixpanel...<br>
        <span style="color: #00f0ff;">➜ Result:</span> 12 enterprise accounts identified with sudden usage drop. Automated webhook triggered: Slack #growth-alerts notified & personalized re-engagement sequence sent!
      `;
      showToast('AI Query executed in 42ms ⚡');
    });
  });
}

function initAiTerminalSimulation() {
  const terminal = document.getElementById('aiTerminalLive');
  if (!terminal) return;

  const events = [
    "[TELEMETRY] Ingested 14,820 events/sec via Snowflake pipeline...",
    "[PREDICTION] User @corp_tech upgraded to Enterprise Plan (+ $2,400 MRR)",
    "[CHURN DEFENSE] Risk detected for Acme Corp. Auto-applied VIP Concierge tag.",
    "[EXPANSION] 5 accounts reached 90% seat quota. Upsell email drafted."
  ];

  let idx = 0;
  setInterval(() => {
    if (!document.getElementById('aiTerminalLive')) return;
    const line = document.createElement('div');
    line.style.color = '#38bdf8';
    line.style.fontSize = '0.85rem';
    line.textContent = `⚡ ${events[idx % events.length]}`;
    terminal.prepend(line);
    if (terminal.childNodes.length > 5) {
      terminal.removeChild(terminal.lastChild);
    }
    idx++;
  }, 4000);
}

// FAQ Accordion
function initFaqAccordion() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isOpen = item.classList.contains('active');

      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

      if (!isOpen) {
        item.classList.add('active');
      }
    });
  });
}

// Modals & Lead Capture
function initModals() {
  const demoModal = document.getElementById('demoModal');
  const videoModal = document.getElementById('videoModal');

  document.querySelectorAll('.modal-close, .modal-overlay').forEach(elem => {
    elem.addEventListener('click', (e) => {
      if (e.target === elem) {
        closeModals();
      }
    });
  });

  // Fast email capture in hero
  const heroForm = document.getElementById('heroTrialForm');
  if (heroForm) {
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = heroForm.querySelector('input');
      const email = input ? input.value : '';
      showToast(`Welcome! 14-Day Free Trial initiated for ${email} 🚀`);
      if (input) input.value = '';
    });
  }

  // Demo Modal Form
  const demoForm = document.getElementById('demoBookingForm');
  if (demoForm) {
    demoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModals();
      showToast('Live VIP Demo Confirmed! Calendar invite dispatched to your inbox. 📅');
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
  });
}

function openDemoModal() {
  const modal = document.getElementById('demoModal');
  if (modal) modal.classList.add('open');
}

function openVideoModal() {
  const modal = document.getElementById('videoModal');
  if (modal) modal.classList.add('open');
}

function closeModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}

// Toast
function showToast(message) {
  let toast = document.querySelector('.toast-bar');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-bar';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<span>✨</span> <span>${message}</span>`;
  toast.classList.add('active');

  setTimeout(() => {
    toast.classList.remove('active');
  }, 3500);
}
