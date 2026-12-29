// ==========================================
// MOBILE & DESKTOP NAVIGATION ACCESSIBILITY
// ==========================================

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

function closeAllDropdowns() {
  if (!navigation) return;
  navigation.querySelectorAll(".nav-dropdown.open").forEach((item) => {
    item.classList.remove("open");
    const trigger = item.querySelector(".dropdown-trigger");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  });
}

function closeMenu() {
  if (!menuButton || !navigation) return;
  navigation.classList.remove("open");
  closeAllDropdowns();
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  navigation.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;

    const dropdown = link.closest(".nav-dropdown");
    const isMobile = window.matchMedia("(max-width: 850px)").matches;

    if (dropdown && link.classList.contains("dropdown-trigger") && isMobile) {
      if (!dropdown.classList.contains("open")) {
        event.preventDefault();
        closeAllDropdowns();
        dropdown.classList.add("open");
        link.setAttribute("aria-expanded", "true");
        return;
      }
    }

    closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-header")) {
      closeAllDropdowns();
      if (navigation.classList.contains("open")) {
        closeMenu();
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllDropdowns();
      if (navigation.classList.contains("open")) {
        closeMenu();
      }
    }
  });
}

// ==========================================
// AUTOMATIC FOOTER YEAR
// ==========================================

document.querySelectorAll(".year").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

// ==========================================
// ENQUIRY FORM SUBMIT FEEDBACK
// ==========================================

const enquiryForm = document.getElementById("contact-enquiry-form");
if (enquiryForm) {
  enquiryForm.addEventListener("submit", () => {
    const submitBtn = enquiryForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
  });
}