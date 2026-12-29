// ==========================================
// ZAYED AI — FLOATING MESSAGE ASSISTANT
// ==========================================

(() => {
  if (document.querySelector(".zayed-ai-root")) return;

  // Optional Gemini API integration (leave enabled: false to use built-in knowledge base)
  const GEMINI_CONFIG = {
    enabled: false,
    apiKey: "",
    model: "gemini-2.5-flash"
  };

  const ZAYED_KNOWLEDGE = `
Sheikh Zayed Children's Welfare Centre (Bombolulu, Off Mombasa-Malindi Highway, P.O. Box 80162-80100, Mombasa, Kenya).
Founded in 1999 by The Zayed Bin Sultan Al Nahyan Charitable and Humanitarian Foundation (UAE); officially opened 10 May 1999 by the late Hon. Shariff Nassir.
Zayed Children School was established in 2004 as an Income Generating Activity (IGA) supporting the orphanage.
Contacts: General enquiries@sheikhzayed.co.ke (+254 713 671 247), Principal principal@sheikhzayed.co.ke (+254 713 671 247), Accounts accounts@sheikhzayed.co.ke (+254 722 223 340).
Office Hours: Mon-Fri 8:00 AM - 4:00 PM, Sat 8:00 AM - 12:00 NOON.
Academics: CBE curriculum (Pre-Primary, Primary, Junior School) + Madrassa (ICDC syllabus: Arabic & Islamic Studies).
Welfare Centre: 19 residential villas (up to 12 orphan children each), skilled House Mothers, orphan admission ages 6-8 (subject to vetting, documentation, and Board of Governors approval), educational sponsorship from primary through higher education.
School Life: Boarding, extracurricular clubs (Drama, Debate, Coding, Robotics, Chess, Scouts, etc.), sports (Football, Basketball, Volleyball, Athletics, Swimming, Badminton, Hockey, Table Tennis), compulsory uniform (Mon-Sat), buses (6:20 AM morning, 5:00 PM evening; Town, Nyali, Kisauni routes), meals (lunch KSh 8,000/term, break-time snacks on cash).
Admissions: Application forms available on admissions.html (Primary, Junior School, Orphanage Sponsorship); updated fee structure coming soon.
`;

  const QUICK_PROMPTS = [
    "Admissions & Forms",
    "Bus Routes & Times",
    "Lunch & Uniform",
    "Orphanage Care",
    "Contact & Hours"
  ];

  const root = document.createElement("div");
  root.className = "zayed-ai-root";
  root.innerHTML = `
    <div class="zayed-ai-panel" role="dialog" aria-label="Chat with Zayed AI" aria-hidden="true">
      <div class="zayed-ai-header">
        <div class="zayed-ai-brand">
          <img src="images/ZAYED LOGO.png" alt="Zayed AI logo">
          <div>
            <strong>Zayed AI</strong>
            <small>Sheikh Zayed Welfare Centre</small>
          </div>
        </div>
        <button type="button" class="zayed-ai-close" aria-label="Close chat">×</button>
      </div>
      <div class="zayed-ai-chips"></div>
      <div class="zayed-ai-messages"></div>
      <form class="zayed-ai-form">
        <input type="text" placeholder="Ask about admissions, buses, uniforms..." aria-label="Type your message" required>
        <button type="submit">Send</button>
      </form>
    </div>
    <button type="button" class="zayed-ai-toast" aria-label="Open Chat with Zayed AI">
      <span>●</span> Chat with Zayed AI
    </button>
    <button type="button" class="zayed-ai-launcher" aria-label="Chat with Zayed AI" aria-expanded="false">
      <img src="images/ZAYED LOGO.png" alt="Sheikh Zayed logo">
    </button>
  `;

  document.body.appendChild(root);

  const panel = root.querySelector(".zayed-ai-panel");
  const launcher = root.querySelector(".zayed-ai-launcher");
  const closeBtn = root.querySelector(".zayed-ai-close");
  const toast = root.querySelector(".zayed-ai-toast");
  const chipsWrap = root.querySelector(".zayed-ai-chips");
  const messagesWrap = root.querySelector(".zayed-ai-messages");
  const form = root.querySelector(".zayed-ai-form");
  const input = form.querySelector("input");

  const storageKey = "zayed_ai_history_v1";
  let history = [];
  try {
    history = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
  } catch (_) {
    history = [];
  }

  function saveHistory() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(history.slice(-24)));
    } catch (_) {}
  }

  function renderMessage(role, text) {
    const bubble = document.createElement("div");
    bubble.className = `zayed-ai-msg ${role}`;
    bubble.textContent = text;
    messagesWrap.appendChild(bubble);
    messagesWrap.scrollTop = messagesWrap.scrollHeight;
  }

  function addMessage(role, text) {
    history.push({ role, text });
    saveHistory();
    renderMessage(role, text);
  }

  function localAnswer(raw) {
    const q = raw.toLowerCase();

    if (/\b(hi|hello|hey|salaam|assalamu|habari|marhaba|good morning|good afternoon|good evening)\b/.test(q)) {
      return "Assalamu Alaikum! Welcome to Sheikh Zayed Children's Welfare Centre. How can I help you today—admissions, bus routes, uniforms, lunch fees, or orphanage care?";
    }
    if (/address|location|where|bombolulu|map|office|hours|open/.test(q)) {
      return "We are at Bombolulu, Off Mombasa–Malindi Highway, P.O. Box 80162-80100, Mombasa, Kenya.\nOffice hours: Mon–Fri 8:00 AM–4:00 PM, Sat 8:00 AM–12:00 NOON.\nPhone: +254 713 671 247 | Email: enquiries@sheikhzayed.co.ke";
    }
    if (/contact|email|phone|accounts|principal|call/.test(q)) {
      return "General / School: enquiries@sheikhzayed.co.ke / principal@sheikhzayed.co.ke (+254 713 671 247).\nAccounts: accounts@sheikhzayed.co.ke (+254 722 223 340).";
    }
    if (/bus|transport|route|town|nyali|kisauni|pickup|drop/.test(q)) {
      return "School buses depart at 6:20 AM (morning) and 5:00 PM (evening) on Town, Nyali, and Kisauni routes. Contact Accounts for subscription details.";
    }
    if (/lunch|meal|food|snack|cafeteria|8,000|8000/.test(q)) {
      return "The lunch programme is KSh 8,000 per term (paid with fees), and break-time snacks are available at the cafeteria on cash.";
    }
    if (/uniform|kanzu|jalbab|pe kit|punjab/.test(q)) {
      return "Uniform is compulsory Mon–Sat for Pre-Primary, Primary, and Junior School (with PE kits on Thursdays, Friday kanzu/jalbab, and Saturday Punjab). See School Life → School Uniform.";
    }
    if (/admission|apply|form|fee|fees|primary|junior/.test(q)) {
      return "Primary, Junior School, and Orphanage Sponsorship forms are on the Admissions page. The updated fee structure is being prepared—contact administration for current availability.";
    }
    if (/orphan|welfare|villa|house mother|sponsorship|age/.test(q)) {
      return "The Welfare Centre has 19 residential villas (up to 12 orphan children each) with House Mothers. Orphanage admissions consider ages 6–8 based on need, documentation, and Board of Governors approval, with educational sponsorship opportunities.";
    }
    if (/cbe|madrassa|arabic|islamic|academics|curriculum/.test(q)) {
      return "We offer Kenya's CBE curriculum across Pre-Primary, Primary, and Junior School, alongside Madrassa studies under the ICDC syllabus.";
    }

    return "I can help with admissions, forms, CBE & Madrassa academics, orphanage care, bus routes, uniforms, lunch fees, and contact hours. For specific approvals or current fee quotes, please reach enquiries@sheikhzayed.co.ke or +254 713 671 247.";
  }

  async function askGemini(prompt) {
    if (!GEMINI_CONFIG.enabled || !GEMINI_CONFIG.apiKey) {
      return localAnswer(prompt);
    }
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_CONFIG.model)}:generateContent?key=${encodeURIComponent(GEMINI_CONFIG.apiKey)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: `You are Zayed AI, assistant for Sheikh Zayed Children's Welfare Centre. Be warm, concise, and strictly grounded in this info:\n${ZAYED_KNOWLEDGE}` }]
          },
          contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
      });
      if (!res.ok) return localAnswer(prompt);
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return reply || localAnswer(prompt);
    } catch (_) {
      return localAnswer(prompt);
    }
  }

  function setOpen(isOpen) {
    panel.classList.toggle("open", isOpen);
    panel.setAttribute("aria-hidden", String(!isOpen));
    launcher.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      toast.classList.remove("visible");
      input.focus();
    }
  }

  QUICK_PROMPTS.forEach((label) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "zayed-ai-chip";
    chip.textContent = label;
    chip.addEventListener("click", () => sendPrompt(label));
    chipsWrap.appendChild(chip);
  });

  if (history.length === 0) {
    addMessage(
      "bot",
      "Assalamu Alaikum! I'm Zayed AI. Ask me about admissions, CBE & Madrassa academics, orphanage care, bus routes, uniforms, lunch, or office hours."
    );
  } else {
    history.forEach((m) => renderMessage(m.role, m.text));
  }

  async function sendPrompt(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    addMessage("user", trimmed);
    input.value = "";
    const thinking = document.createElement("div");
    thinking.className = "zayed-ai-msg bot";
    thinking.textContent = "Thinking...";
    messagesWrap.appendChild(thinking);
    messagesWrap.scrollTop = messagesWrap.scrollHeight;

    const reply = await askGemini(trimmed);
    thinking.remove();
    addMessage("bot", reply);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendPrompt(input.value);
  });

  launcher.addEventListener("click", () => setOpen(!panel.classList.contains("open")));
  closeBtn.addEventListener("click", () => setOpen(false));
  toast.addEventListener("click", () => setOpen(true));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("open")) {
      setOpen(false);
    }
  });

  let toastTimer = null;
  function pulseToast() {
    if (panel.classList.contains("open")) return;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 4800);
  }

  setTimeout(pulseToast, 2200);
  setInterval(pulseToast, 14000);
})();