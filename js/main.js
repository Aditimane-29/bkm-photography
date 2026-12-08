/* ==========================================================================
   B.K.M Photography — Interactive Behavior (Vanilla JS)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initGalleryFilter();
  initLightbox();
  initLeadForms();
});

function initMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const navList = document.querySelector("[data-nav-list]");
  if (!toggle || !navList) return;

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    navList.classList.toggle("is-open", !expanded);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navList.classList.contains("is-open")) {
      toggle.setAttribute("aria-expanded", "false");
      navList.classList.remove("is-open");
      toggle.focus();
    }
  });
}

function initGalleryFilter() {
  const buttons = Array.from(document.querySelectorAll("[data-filter-btn]"));
  const items = Array.from(document.querySelectorAll("[data-gallery-item]"));
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-filter-btn");

      buttons.forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });

      items.forEach((item) => {
        const category = item.getAttribute("data-category");
        const shouldShow = target === "all" || category === target;
        item.hidden = !shouldShow;
      });
    });
  });
}

function initLightbox() {
  const modal = document.querySelector("[data-lightbox]");
  if (!modal) return;

  const imgEl = modal.querySelector("[data-lightbox-img]");
  const captionEl = modal.querySelector("[data-lightbox-caption]");
  const closeBtn = modal.querySelector("[data-lightbox-close]");
  const prevBtn = modal.querySelector("[data-lightbox-prev]");
  const nextBtn = modal.querySelector("[data-lightbox-next]");

  const allTriggers = Array.from(document.querySelectorAll("[data-lightbox-trigger]"));
  if (!allTriggers.length) return;

  let currentIndex = 0;
  let lastFocused = null;

  const getVisibleTriggers = () => allTriggers.filter((el) => !el.hidden);

  const renderSlide = (index) => {
    const visible = getVisibleTriggers();
    if (!visible.length) return;
    currentIndex = (index + visible.length) % visible.length;

    const trigger = visible[currentIndex];
    const sourceImg = trigger.querySelector("img");
    const title = trigger.getAttribute("data-title") || sourceImg?.alt || "";

    imgEl.src = sourceImg.src;
    imgEl.alt = sourceImg.alt;
    captionEl.textContent = title;
  };

  const openModal = (trigger) => {
    const visible = getVisibleTriggers();
    const index = visible.indexOf(trigger);
    lastFocused = document.activeElement;
    renderSlide(index >= 0 ? index : 0);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  allTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => openModal(trigger));
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal(trigger);
      }
    });
  });

  closeBtn.addEventListener("click", closeModal);
  prevBtn.addEventListener("click", () => renderSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => renderSlide(currentIndex + 1));

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") closeModal();
    if (event.key === "ArrowLeft") renderSlide(currentIndex - 1);
    if (event.key === "ArrowRight") renderSlide(currentIndex + 1);
  });
}

function initLeadForms() {
  const SERVICE_PHONE = "919630360993";

  // Pre-fill service dropdown if ?service= query parameter is present
  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get("service");
  const serviceSelect = document.querySelector("#lead-service");
  if (requestedService && serviceSelect) {
    const match = Array.from(serviceSelect.options).find(
      (opt) => opt.value.toLowerCase() === requestedService.toLowerCase()
    );
    if (match) serviceSelect.value = match.value;
  }

  // Handle full booking form on contact.html
  const contactForm = document.querySelector("[data-lead-form]");
  if (contactForm) {
    const statusBox = document.querySelector("[data-form-status]");
    const summaryText = document.querySelector("[data-form-summary]");
    const whatsappLink = document.querySelector("[data-whatsapp-handoff]");

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = contactForm.querySelector("#lead-name");
      const phone = contactForm.querySelector("#lead-phone");
      const service = contactForm.querySelector("#lead-service");
      const date = contactForm.querySelector("#lead-date");
      const location = contactForm.querySelector("#lead-location");
      const notes = contactForm.querySelector("#lead-notes");

      let valid = true;

      const setError = (field, message) => {
        const err = field.parentElement.querySelector(".field-error");
        if (err) err.textContent = message;
        if (message) valid = false;
      };

      setError(name, name.value.trim().length < 2 ? "Please enter your name." : "");
      const digits = phone.value.replace(/\D/g, "");
      setError(phone, digits.length < 10 ? "Please enter a valid 10-digit phone or WhatsApp number." : "");
      setError(service, !service.value ? "Please choose a shoot or service type." : "");

      if (!valid) return;

      const messageLines = [
        `Hello B.K.M Photography,`,
        `Name: ${name.value.trim()}`,
        `Phone: ${phone.value.trim()}`,
        `Service: ${service.value}`,
        date.value ? `Preferred Date: ${date.value}` : null,
        location.value.trim() ? `Location: ${location.value.trim()}` : null,
        notes.value.trim() ? `Details: ${notes.value.trim()}` : null,
      ].filter(Boolean);

      const encoded = encodeURIComponent(messageLines.join("\n"));
      whatsappLink.href = `https://wa.me/${SERVICE_PHONE}?text=${encoded}`;

      summaryText.textContent = `Thank you, ${name.value.trim()}. Your ${service.value} inquiry is ready — tap below to send it directly to B.K.M Photography on WhatsApp (9630360993) or call the studio.`;
      statusBox.hidden = false;
      statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  // Handle quick callback form on index.html
  const quickForm = document.querySelector("[data-quick-lead]");
  if (quickForm) {
    const quickStatus = document.querySelector("[data-quick-status]");
    const quickWa = document.querySelector("[data-quick-wa]");
    const quickMsg = document.querySelector("[data-quick-msg]");

    quickForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = quickForm.querySelector("[name='quick_name']");
      const phone = quickForm.querySelector("[name='quick_phone']");
      const service = quickForm.querySelector("[name='quick_service']");

      const digits = phone.value.replace(/\D/g, "");
      if (name.value.trim().length < 2 || digits.length < 10) {
        quickMsg.textContent = "Please enter your name and a valid 10-digit mobile number.";
        quickStatus.hidden = false;
        quickWa.hidden = true;
        return;
      }

      const text = encodeURIComponent(
        `Hello B.K.M Photography, please call me back regarding ${service.value}.\nName: ${name.value.trim()}\nPhone: ${phone.value.trim()}`
      );
      quickMsg.textContent = `Inquiry prepared for ${name.value.trim()} (${service.value}). Send on WhatsApp for an instant response:`;
      quickWa.href = `https://wa.me/${SERVICE_PHONE}?text=${text}`;
      quickWa.hidden = false;
      quickStatus.hidden = false;
    });
  }
}
