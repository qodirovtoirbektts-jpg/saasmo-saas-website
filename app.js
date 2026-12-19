/**
 * Raqam — onlayn doʻkonlar uchun savdo tahlili
 * Narxlar, kalkulyator va namunaviy soʻrovlar
 */

// State
let isAnnualBilling = true;

// Pricing Model
const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/\u00a0|,/g, ' ');
const PRICING_DATA = {
  starter: { monthly: 290000, annual: 220000 },
  growth: { monthly: 790000, annual: 590000 },
  enterprise: { monthly: 2490000, annual: 1890000 }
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
  const periodLabel = isAnnualBilling ? 'soʻm / oy (yillik toʻlovda)' : 'soʻm / oy';

  document.getElementById('priceStarter').textContent = fmt(PRICING_DATA.starter[mode]);
  document.getElementById('priceGrowth').textContent = fmt(PRICING_DATA.growth[mode]);
  document.getElementById('priceEnterprise').textContent = fmt(PRICING_DATA.enterprise[mode]);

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
  const mrr = parseFloat(document.getElementById('calcMrr').value) || 120;
  const churnRate = (parseFloat(document.getElementById('calcChurn').value) || 4.5) / 100;
  const teamSize = parseInt(document.getElementById('calcArpu').value, 10) || 15;

  // Update visual slider values
  document.getElementById('valMrr').textContent = `${mrr} mln soʻm`;
  document.getElementById('valChurn').textContent = `${(churnRate * 100).toFixed(1)}%`;
  document.getElementById('valArpu').textContent = `${teamSize} ta xodim`;

  // Taxmin: Raqam qaytmay qolgan mijozlar ulushini oʻrtacha 38% ga kamaytiradi
  const monthlyRevenueLostToChurn = mrr * 1e6 * churnRate;
  const monthlySaved = monthlyRevenueLostToChurn * 0.38;
  const annualSaved = monthlySaved * 12;

  // Biznes tarifining yillik narxi
  const annualSaasCost = PRICING_DATA.growth.annual * 12;
  const roiMultiplier = Math.round((annualSaved / annualSaasCost) * 10) / 10;
  const paybackDays = Math.max(1, Math.round((annualSaasCost / (monthlySaved / 30))));

  document.getElementById('roiAnnualSaved').textContent = `${fmt(annualSaved)} soʻm`;
  document.getElementById('roiMonthlyRetained').textContent = `+${fmt(monthlySaved)} soʻm / oy`;
  document.getElementById('roiMultiplier').textContent = `${roiMultiplier} barobar`;
  document.getElementById('roiPayback').textContent = `${paybackDays} kun`;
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
        <span style="color: #6366f1;">> savol:</span> "${prompt}"<br>
        <span style="color: #10b981;">✔ Raqam:</span> oxirgi 90 kundagi 4 820 ta buyurtma koʻrib chiqildi (Click, Payme, saytdagi savat).<br>
        <span style="color: #00f0ff;">➜ Natija:</span> ${PROMPT_ANSWERS[prompt] || 'Javob tayyor.'}
      `;
      showToast('Hisobot tayyor');
    });
  });
}

const PROMPT_ANSWERS = {
  'Bu oy qaysi mijozlar xarid qilmay qoʻydi?': '23 ta doimiy mijoz 45 kundan beri buyurtma bermagan. Ularning oʻrtacha cheki 410 000 soʻm. Roʻyxat Excel faylga tayyorlandi.',
  'Qaysi reklama eng koʻp qayta xaridor olib keldi?': 'Instagram reklamasidan kelganlarning 18%, Telegram kanaldan kelganlarning 31% qayta xarid qilgan.',
  'Toʻlov oʻtmay qolsa Telegramʼga xabar yubor': 'Sozlandi: toʻlov rad etilsa, doʻkon egasiga va menejerga Telegram orqali darhol xabar keladi.'
};

function initAiTerminalSimulation() {
  const terminal = document.getElementById('aiTerminalLive');
  if (!terminal) return;

  const events = [
    "[BUYURTMA] Payme: 386 000 soʻm, Chilonzor — bugun 14-buyurtma",
    "[QAYTGAN MIJOZ] Malika Y. 2 oydan keyin yana xarid qildi",
    "[OGOHLANTIRISH] 23 ta doimiy mijoz 45 kundan beri xarid qilmadi",
    "[TELEGRAM] Kechki hisobot doʻkon egasiga yuborildi"
  ];

  let idx = 0;
  setInterval(() => {
    if (!document.getElementById('aiTerminalLive')) return;
    const line = document.createElement('div');
    line.style.color = '#38bdf8';
    line.style.fontSize = '0.85rem';
    line.textContent = `${events[idx % events.length]}`;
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
      showToast(`Rahmat! 14 kunlik bepul sinov ${email} uchun ochildi`);
      if (input) input.value = '';
    });
  }

  // Demo Modal Form
  const demoForm = document.getElementById('demoBookingForm');
  if (demoForm) {
    demoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModals();
      showToast('Soʻrov qabul qilindi. Namoyish vaqtini kelishish uchun qoʻngʻiroq qilamiz.');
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

  toast.innerHTML = `<span></span> <span>${message}</span>`;
  toast.classList.add('active');

  setTimeout(() => {
    toast.classList.remove('active');
  }, 3500);
}
