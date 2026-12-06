/* SHARED NAVIGATION START */
const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

if (primaryNavigation) {
  const themeToggle = document.createElement("button");
  themeToggle.className = "theme-toggle";
  themeToggle.type = "button";
  themeToggle.setAttribute("aria-label", "Switch to dark theme");
  themeToggle.innerHTML = '<i class="bi bi-moon-stars" aria-hidden="true"></i><span>Dark mode</span>';

  const navCta = primaryNavigation.querySelector(".nav-cta");
  if (navCta) {
    primaryNavigation.insertBefore(themeToggle, navCta);
  } else {
    primaryNavigation.append(themeToggle);
  }

  const updateThemeToggle = () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle.innerHTML = isDark
      ? '<i class="bi bi-sun" aria-hidden="true"></i><span>Light mode</span>'
      : '<i class="bi bi-moon-stars" aria-hidden="true"></i><span>Dark mode</span>';
  };

  updateThemeToggle();
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem("site-theme", nextTheme);
    } catch (error) {
      console.warn("Theme preference could not be saved to local storage:", error);
    }
    updateThemeToggle();
  });
}

if (menuToggle && primaryNavigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    primaryNavigation.classList.toggle("is-open", !isOpen);
  });

  primaryNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      primaryNavigation.classList.remove("is-open");
    });
  });
}
/* SHARED NAVIGATION END */

/* SCROLL REVEAL AND QUICK CONTACT START */
const revealElements = document.querySelectorAll(
  ".purpose-card, .service-preview, .all-service-card, .experience-card, .special-skill-card, .certificate-card, .contact-info-card"
);

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => {
    element.classList.add("reveal-on-scroll");
    revealObserver.observe(element);
  });
}

if (!document.querySelector(".floating-whatsapp")) {
  const whatsappLink = document.createElement("a");
  whatsappLink.className = "floating-whatsapp";
  whatsappLink.href = "https://wa.me/8801895282867?text=Hello%2C%20I%27d%20like%20to%20discuss%20a%20website%20project.";
  whatsappLink.target = "_blank";
  whatsappLink.rel = "noopener";
  whatsappLink.setAttribute("aria-label", "Chat about a project on WhatsApp");
  whatsappLink.innerHTML = '<i class="bi bi-whatsapp" aria-hidden="true"></i><span>Let’s talk</span>';
  document.body.append(whatsappLink);
}
/* SCROLL REVEAL AND QUICK CONTACT END */

/* FOOTER DATE AND TIME START */
const currentYear = document.querySelector("[data-current-year]");
const liveTime = document.querySelector("[data-live-time]");

function updateFooterClock() {
  const now = new Date();

  if (currentYear) {
    currentYear.textContent = String(now.getFullYear());
  }

  if (liveTime) {
    liveTime.textContent = new Intl.DateTimeFormat("en-BD", {
      dateStyle: "medium",
      timeStyle: "medium"
    }).format(now);
  }
}

updateFooterClock();
window.setInterval(updateFooterClock, 1000);
/* FOOTER DATE AND TIME END */

/* HOME HERO CAROUSEL START */
const slides = Array.from(document.querySelectorAll("[data-slide]"));
const slideDots = Array.from(document.querySelectorAll("[data-slide-to]"));
let activeSlideIndex = 0;

function showSlide(index) {
  if (!slides.length) {
    return;
  }

  activeSlideIndex = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeSlideIndex;
    slide.hidden = !isActive;
    slide.classList.toggle("is-active", isActive);
  });

  slideDots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === activeSlideIndex;
    dot.classList.toggle("is-active", isActive);

    if (isActive) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

const previousSlideButton = document.querySelector("[data-slide-prev]");
const nextSlideButton = document.querySelector("[data-slide-next]");

if (previousSlideButton) {
  previousSlideButton.addEventListener("click", () => {
    showSlide(activeSlideIndex - 1);
  });
}

if (nextSlideButton) {
  nextSlideButton.addEventListener("click", () => {
    showSlide(activeSlideIndex + 1);
  });
}

slideDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    showSlide(Number(dot.dataset.slideTo));
  });
});
/* HOME HERO CAROUSEL END */

/* CERTIFICATE MODAL START */
const certificateModalElement = document.querySelector("[data-certificate-modal]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalDescription = document.querySelector("[data-modal-description]");
const certificateModal = certificateModalElement && window.bootstrap
  ? window.bootstrap.Modal.getOrCreateInstance(certificateModalElement)
  : null;
let lastFocusedCertificate = null;

document.querySelectorAll("[data-certificate-title]").forEach((certificate) => {
  certificate.addEventListener("click", () => {
    if (!certificateModal || !modalTitle || !modalDescription) {
      console.error("Bootstrap Modal is unavailable; certificate details cannot be opened.");
      return;
    }

    lastFocusedCertificate = certificate;
    modalTitle.textContent = certificate.dataset.certificateTitle || "Certificate details";
    modalDescription.textContent = certificate.dataset.certificateDetail || "Add certificate details here.";
    certificateModal.show();
  });
});

if (certificateModalElement) {
  certificateModalElement.addEventListener("hidden.bs.modal", () => {
    if (lastFocusedCertificate) {
      lastFocusedCertificate.focus();
    }
  });
}
/* CERTIFICATE MODAL END */

/* FAQ ACCORDION START */
document.querySelectorAll(".faq-question").forEach((button) => {
  const initialAnswerId = button.getAttribute("aria-controls");
  const initialAnswer = initialAnswerId ? document.getElementById(initialAnswerId) : null;

  if (initialAnswer) {
    initialAnswer.hidden = button.getAttribute("aria-expanded") !== "true";
  }

  button.addEventListener("click", () => {
    const answerId = button.getAttribute("aria-controls");
    const answer = answerId ? document.getElementById(answerId) : null;

    if (!answer) {
      return;
    }

    const isExpanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isExpanded));
    answer.hidden = isExpanded;
  });
});
/* FAQ ACCORDION END */

/* EXPERIENCE FILTER START */
const experienceFilterButtons = document.querySelectorAll("[data-experience-filter]");
const experienceCards = document.querySelectorAll("[data-experience-category]");

experienceFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCategory = button.dataset.experienceFilter;
    experienceFilterButtons.forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-active", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });

    experienceCards.forEach((card) => {
      card.hidden = selectedCategory !== "all" && card.dataset.experienceCategory !== selectedCategory;
    });
  });
});
/* EXPERIENCE FILTER END */

/* PROJECT BRIEF BUILDER START */
const quoteBuilder = document.querySelector("[data-quote-builder]");
const quoteLink = document.querySelector("[data-quote-link]");

if (quoteBuilder && quoteLink) {
  const updateQuoteLink = () => {
    const formData = new FormData(quoteBuilder);
    const selectedServices = formData.getAll("service");
    const timeline = formData.get("timeline");
    const brief = [
      "Hello Mahmudul, I would like to discuss a website project.",
      `Services: ${selectedServices.length ? selectedServices.join(", ") : "Please help me choose"}.`,
      `Preferred timeline: ${timeline}.`,
      "Could you share a custom quote?"
    ].join("\n");

    quoteLink.href = `https://wa.me/8801895282867?text=${encodeURIComponent(brief)}`;
  };

  quoteBuilder.addEventListener("change", updateQuoteLink);
  updateQuoteLink();
}
/* PROJECT BRIEF BUILDER END */

/* CONTACT FORM SUBMISSION START */
const contactForm = document.querySelector("[data-contact-form]");
const formFeedback = document.querySelector("[data-form-feedback]");
const formPopup = document.querySelector("[data-form-popup]");
const formPopupTitle = document.querySelector("[data-form-popup-title]");
const formPopupMessage = document.querySelector("[data-form-popup-message]");
const formPopupIcon = document.querySelector("[data-form-popup-icon]");

function showFormPopup(title, message, state) {
  if (!formPopup || !formPopupTitle || !formPopupMessage || !formPopupIcon) {
    return;
  }

  formPopupTitle.textContent = title;
  formPopupMessage.textContent = message;
  formPopupIcon.dataset.state = state;
  formPopupIcon.innerHTML = state === "error"
    ? '<i class="bi bi-exclamation-lg"></i>'
    : '<i class="bi bi-check2"></i>';

  if (typeof formPopup.showModal === "function") {
    formPopup.showModal();
  } else {
    formPopup.setAttribute("open", "");
  }
}

function closeFormPopup() {
  if (!formPopup) {
    return;
  }

  if (typeof formPopup.close === "function") {
    formPopup.close();
  } else {
    formPopup.removeAttribute("open");
  }
}

if (formPopup) {
  formPopup.querySelectorAll("[data-form-popup-close]").forEach((closeButton) => {
    closeButton.addEventListener("click", closeFormPopup);
  });

  formPopup.addEventListener("click", (event) => {
    if (event.target === formPopup) {
      closeFormPopup();
    }
  });
}

if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const submitLabel = contactForm.querySelector("[data-submit-label]");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) {
      return;
    }

    if (formFeedback) {
      formFeedback.dataset.state = "sending";
      formFeedback.textContent = "Sending your enquiry…";
    }

    if (submitButton) {
      submitButton.disabled = true;
      if (submitLabel) {
        submitLabel.textContent = "Sending…";
      }
    }

    try {
      const endpoint = contactForm.dataset.endpoint.trim();
      if (!endpoint) {
        throw new Error("The free Google Sheets connection needs to be set up first. Follow BACKEND_SETUP.md.");
      }

      const payload = Object.fromEntries(new FormData(contactForm).entries());
      const response = await fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        body: new URLSearchParams(payload)
      });

      if (response.type !== "opaque" && !response.ok) {
        throw new Error("Your enquiry could not be sent. Please try again.");
      }

      if (formFeedback) {
        formFeedback.dataset.state = "success";
        formFeedback.textContent = "Your enquiry was sent to Google Sheets. The browser cannot confirm it was saved, so please contact me directly if you do not hear back.";
      }

      showFormPopup(
        "Enquiry sent",
        "Thank you! Your enquiry was submitted successfully.",
        "success"
      );
      contactForm.reset();
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Unable to send your enquiry. Please try again.";

      if (formFeedback) {
        formFeedback.dataset.state = "error";
        formFeedback.textContent = errorMessage;
      }

      showFormPopup("Unable to send", errorMessage, "error");
      console.error("Contact form submission failed:", error);
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        if (submitLabel) {
          submitLabel.textContent = "Send enquiry";
        }
      }
    }
  });
}
/* CONTACT FORM SUBMISSION END */
