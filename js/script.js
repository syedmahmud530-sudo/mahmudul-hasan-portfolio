/* SHARED NAVIGATION START */
const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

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

/* CONTACT FORM SUBMISSION START */
const contactForm = document.querySelector("[data-contact-form]");
const formFeedback = document.querySelector("[data-form-feedback]");

if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');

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
      submitButton.textContent = "Sending…";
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

      contactForm.reset();
    } catch (error) {
      if (formFeedback) {
        formFeedback.dataset.state = "error";
        formFeedback.textContent = error instanceof Error
          ? error.message
          : "Unable to send your enquiry. Please try again.";
      }

      console.error("Contact form submission failed:", error);
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send enquiry";
      }
    }
  });
}
/* CONTACT FORM SUBMISSION END */
