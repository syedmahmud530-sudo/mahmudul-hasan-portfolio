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

/* SCROLL REVEAL START */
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

/* SCROLL REVEAL END */

/* FOOTER DATE AND TIME START */
const currentYear = document.querySelector("[data-current-year]");
const liveTime = document.querySelector("[data-live-time]");
const footerTimeFormatter = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short"
});

function updateFooterClock() {
  const now = new Date();

  if (currentYear) {
    currentYear.textContent = String(now.getFullYear());
  }

  if (liveTime) {
    liveTime.textContent = footerTimeFormatter.format(now);
  }
}

updateFooterClock();
window.setInterval(updateFooterClock, 60_000);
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
const certificateModalClose = certificateModalElement
  ? certificateModalElement.querySelector("[data-certificate-modal-close]")
  : null;
let lastFocusedCertificate = null;

document.querySelectorAll("[data-certificate-title]").forEach((certificate) => {
  certificate.addEventListener("click", () => {
    if (!certificateModalElement || !modalTitle || !modalDescription
      || typeof certificateModalElement.showModal !== "function") {
      console.error("Certificate dialog is unavailable; certificate details cannot be opened.");
      return;
    }

    lastFocusedCertificate = certificate;
    modalTitle.textContent = certificate.dataset.certificateTitle || "Certificate details";
    modalDescription.textContent = certificate.dataset.certificateDetail || "Add certificate details here.";
    certificateModalElement.showModal();
  });
});

if (certificateModalElement) {
  certificateModalElement.addEventListener("close", () => {
    if (lastFocusedCertificate) {
      lastFocusedCertificate.focus();
    }
  });
  certificateModalElement.addEventListener("click", (event) => {
    if (event.target === certificateModalElement) {
      certificateModalElement.close();
    }
  });
}

if (certificateModalClose && certificateModalElement) {
  certificateModalClose.addEventListener("click", () => certificateModalElement.close());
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
      "Hello Syed, I would like to discuss a website project.",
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

/* LIVE DEVICE MARKETPLACE START */
const devicePostForm = document.querySelector("[data-device-post-form]");
const deviceListings = document.querySelector("[data-device-listings]");
const deviceFeedback = document.querySelector("[data-device-feedback]");
const deviceCount = document.querySelector("[data-device-count]");
const deviceAdminLock = document.querySelector("[data-device-admin-lock]");
const deviceSearch = document.querySelector("[data-device-search]");
const deviceSort = document.querySelector("[data-device-sort]");
const deviceFilterGroup = document.querySelector("[data-device-filter-group]");
const deviceTypeSelect = document.querySelector("#device-type");
const customCategoryRow = document.querySelector("[data-product-category-custom-row]");
const customCategoryInput = document.querySelector("[data-product-category-custom]");
const deviceFormAction = document.querySelector("[data-device-form-action]");
const deviceSubmitLabel = document.querySelector("[data-device-submit-label]");
const deviceEditCancel = document.querySelector("[data-device-edit-cancel]");
const deviceMarketplace = document.querySelector("[data-device-marketplace]");
const deviceEndpoint = deviceMarketplace ? deviceMarketplace.dataset.endpoint.trim() : "";
const deviceStorageKey = "mahmudul-device-listings";
const deviceAdminSessionKey = "mahmudul-device-admin";
const deviceAdminPasswordHash = "6bbf7579d4e57665bc1812d508e33b2efcfd0c1d4d5f7bbb7b5f33055274e5a6";
let deviceAdminUnlocked = false;
let activeDeviceFilter = "all";
let deviceEditingListingId = null;
let deviceEditingImages = [];

function getDeviceListings() {
  if (deviceEndpoint) {
    try {
      const savedListings = JSON.parse(window.localStorage.getItem(deviceStorageKey) || "[]");
      return Array.isArray(savedListings) ? savedListings : [];
    } catch (error) {
      console.warn("Saved device listings could not be read:", error);
      return [];
    }
  }

  try {
    const savedListings = JSON.parse(window.localStorage.getItem(deviceStorageKey) || "[]");
    return Array.isArray(savedListings) ? savedListings : [];
  } catch (error) {
    console.warn("Saved device listings could not be read:", error);
    return [];
  }
}

function saveDeviceListings(listings) {
  try {
    window.localStorage.setItem(deviceStorageKey, JSON.stringify(listings));
    return true;
  } catch (error) {
    console.warn("Device listings could not be saved:", error);
    return false;
  }
}

function updateCustomCategoryVisibility() {
  if (!deviceTypeSelect || !customCategoryRow || !customCategoryInput) {
    return;
  }

  const needsCustomCategory = deviceTypeSelect.value === "Other";
  customCategoryRow.hidden = !needsCustomCategory;
  customCategoryInput.required = needsCustomCategory;
  if (!needsCustomCategory) {
    customCategoryInput.value = "";
  }
}

function setDeviceFormMode(isEditing) {
  if (deviceFormAction) {
    deviceFormAction.textContent = isEditing ? "Edit" : "Post a";
  }
  if (deviceSubmitLabel) {
    deviceSubmitLabel.textContent = isEditing ? "Save changes" : "Post listing";
  }
  if (deviceEditCancel) {
    deviceEditCancel.hidden = !isEditing;
  }
}

function resetDevicePostForm() {
  deviceEditingListingId = null;
  deviceEditingImages = [];
  if (devicePostForm) {
    devicePostForm.reset();
  }
  setDeviceFormMode(false);
  updateCustomCategoryVisibility();
  if (deviceFeedback) {
    deviceFeedback.textContent = "";
    delete deviceFeedback.dataset.state;
  }
}

function startDeviceListingEdit(listing) {
  if (!devicePostForm || !deviceAdminUnlocked) {
    return;
  }

  deviceEditingListingId = String(listing.id);
  deviceEditingImages = getListingImages(listing);
  devicePostForm.hidden = false;
  devicePostForm.reset();

  const titleInput = devicePostForm.querySelector("#device-title");
  const priceInput = devicePostForm.querySelector("#device-price");
  const conditionSelect = devicePostForm.querySelector("#device-condition");
  const detailsInput = devicePostForm.querySelector("#device-details");
  const phoneInput = devicePostForm.querySelector("#device-phone");
  const imageInput = devicePostForm.querySelector("#device-image");
  if (titleInput) {
    titleInput.value = listing.title || "";
  }
  if (priceInput) {
    priceInput.value = String(listing.price || "").replace(/,/g, "");
  }
  if (conditionSelect) {
    conditionSelect.value = listing.condition || "";
  }
  if (detailsInput) {
    detailsInput.value = listing.details || "";
  }
  if (phoneInput) {
    phoneInput.value = listing.phone || "";
  }
  if (imageInput) {
    imageInput.value = "";
  }

  if (deviceTypeSelect) {
    const category = getProductCategory(listing);
    const hasCategoryOption = Array.from(deviceTypeSelect.options)
      .some((option) => option.value === category);
    deviceTypeSelect.value = hasCategoryOption ? category : "Other";
    deviceTypeSelect.dispatchEvent(new Event("change", { bubbles: true }));
    if ((!hasCategoryOption || category === "Other") && customCategoryInput) {
      customCategoryInput.value = category;
    }
  }

  setDeviceFormMode(true);
  if (deviceFeedback) {
    deviceFeedback.textContent = "";
    delete deviceFeedback.dataset.state;
  }
  devicePostForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function getTextSha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function unlockDeviceAdmin() {
  if (!devicePostForm) {
    return;
  }

  const password = window.prompt("Enter the product listing admin password:");
  if (password === null) {
    return;
  }

  try {
    const passwordHash = await getTextSha256(password);
    if (passwordHash !== deviceAdminPasswordHash) {
      if (deviceFeedback) {
        deviceFeedback.dataset.state = "error";
        deviceFeedback.textContent = "Wrong admin password.";
      }
      window.alert("Wrong admin password.");
      return;
    }

    deviceAdminUnlocked = true;
    window.sessionStorage.setItem(deviceAdminSessionKey, "unlocked");
    devicePostForm.hidden = false;
    if (deviceAdminLock) {
      deviceAdminLock.innerHTML = '<i class="bi bi-unlock"></i> Logout';
    }
    renderDeviceListings();
    loadSharedDeviceListings();
  } catch (error) {
    console.error("Admin login could not be completed:", error);
  }
}

function lockDeviceAdmin() {
  deviceAdminUnlocked = false;
  window.sessionStorage.removeItem(deviceAdminSessionKey);
  resetDevicePostForm();
  if (devicePostForm) {
    devicePostForm.hidden = true;
  }
  if (deviceAdminLock) {
    deviceAdminLock.innerHTML = '<i class="bi bi-lock"></i> Admin login';
  }
  renderDeviceListings();
}

if (deviceAdminLock) {
  deviceAdminLock.addEventListener("click", () => {
    if (deviceAdminUnlocked) {
      lockDeviceAdmin();
    } else {
      unlockDeviceAdmin();
    }
  });
}

if (deviceTypeSelect && customCategoryRow && customCategoryInput && devicePostForm) {
  deviceTypeSelect.addEventListener("change", updateCustomCategoryVisibility);
  devicePostForm.addEventListener("reset", () => {
    window.setTimeout(updateCustomCategoryVisibility, 0);
  });
  updateCustomCategoryVisibility();
}

if (deviceEditCancel) {
  deviceEditCancel.addEventListener("click", resetDevicePostForm);
}

function formatDevicePrice(price) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0
  }).format(Number(price));
}

function getProductCategory(listing) {
  return String(listing.type || "Other").trim() || "Other";
}

function getProductIcon(category) {
  const normalizedCategory = category.toLocaleLowerCase();
  if (normalizedCategory === "phone") {
    return "bi bi-phone";
  }
  if (normalizedCategory === "laptop") {
    return "bi bi-laptop";
  }
  if (normalizedCategory.includes("cosmetic") || normalizedCategory.includes("beauty")) {
    return "bi bi-stars";
  }
  if (normalizedCategory.includes("accessor")) {
    return "bi bi-headphones";
  }
  if (normalizedCategory.includes("home")) {
    return "bi bi-house";
  }
  return "bi bi-bag";
}

function getListingImages(listing) {
  if (Array.isArray(listing.images)) {
    return listing.images.filter((image) => typeof image === "string" && image);
  }
  if (typeof listing.image === "string" && listing.image) {
    try {
      const parsed = JSON.parse(listing.image);
      if (Array.isArray(parsed)) {
        return parsed.filter((image) => typeof image === "string" && image);
      }
    } catch (error) {
      return [listing.image];
    }
  }
  return [];
}

async function loadListingDetailPage() {
  const detail = document.querySelector("[data-listing-detail]");
  if (!detail) {
    return;
  }

  const params = new URL(window.location.href).searchParams;
  const listingId = params.get("id");
  const titleFromUrl = params.get("title");
  const listingEndpointUrl = "https://script.google.com/macros/s/AKfycbw1CzelWblnfOSnxt9eJaLklVD4NNEQmYFNn6xahHVt_lsBY3-Y85sOZH27ybYZd4BEeQ/exec";
  let listing = null;

  try {
    const savedListings = JSON.parse(window.localStorage.getItem(deviceStorageKey) || "[]");
    if (Array.isArray(savedListings)) {
      listing = savedListings.find((item) => String(item.id) === String(listingId)) || null;
    }
  } catch (error) {
    console.warn("Saved listing could not be read:", error);
  }

  if (!listing) {
    try {
      const response = await fetch(`${listingEndpointUrl}?t=${Date.now()}`, { cache: "no-store" });
      const payload = await response.json();
      if (payload.ok && Array.isArray(payload.listings)) {
        listing = payload.listings.find((item) => String(item.id) === String(listingId)) || null;
      }
    } catch (error) {
      console.warn("Shared listing could not be loaded:", error);
    }
  }

  if (!listing) {
    document.querySelector("[data-listing-title]").textContent = titleFromUrl || "Listing unavailable";
    document.querySelector("[data-listing-details]").textContent =
      "This listing may have been removed or is temporarily unavailable.";
    return;
  }

  const title = listing.title;
  const category = getProductCategory(listing);
  const description = `${title} - ${listing.condition} ${category} for ${formatDevicePrice(listing.price)}. ${listing.details || "Contact Syed Mahmud for availability."}`;
  document.title = `${title} | Product Listing | Syed Mahmud`;
  document.querySelector("[data-listing-breadcrumb]").textContent = title;
  document.querySelector("[data-listing-title]").textContent = title;
  document.querySelector("[data-listing-meta]").textContent =
    `${category} | ${listing.condition}`;
  document.querySelector("[data-listing-price]").textContent =
    formatDevicePrice(listing.price);
  document.querySelector("[data-listing-details]").textContent =
    listing.details || "Contact me for more details.";

  const whatsappMessage = [
    `Hello Syed, I am interested in ${title}.`,
    `Category: ${category}.`,
    `Price: ${formatDevicePrice(listing.price)}.`,
    `Condition: ${listing.condition}.`,
    listing.details || ""
  ].join("\n");
  const whatsapp = document.querySelector("[data-listing-whatsapp]");
  whatsapp.href =
    `https://wa.me/${listing.phone.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappMessage)}`;

  const media = document.querySelector("[data-listing-media]");
  media.replaceChildren();
  const listingImages = getListingImages(listing);
  if (listingImages.length) {
    const gallery = document.createElement("div");
    gallery.className = "listing-gallery";
    const mainImage = document.createElement("img");
    mainImage.className = "listing-gallery-main";
    mainImage.src = listingImages[0];
    mainImage.alt = title;
    mainImage.decoding = "async";
    gallery.append(mainImage);

    if (listingImages.length > 1) {
      const thumbnails = document.createElement("div");
      thumbnails.className = "listing-gallery-thumbnails";
      listingImages.forEach((imageUrl, index) => {
        const thumbnail = document.createElement("button");
        thumbnail.type = "button";
        thumbnail.className = "listing-gallery-thumbnail";
        thumbnail.setAttribute("aria-label", `Show photo ${index + 1}`);
        const thumbImage = document.createElement("img");
        thumbImage.src = imageUrl;
        thumbImage.alt = `${title} photo ${index + 1}`;
        thumbImage.loading = "lazy";
        thumbImage.decoding = "async";
        thumbnail.append(thumbImage);
        thumbnail.addEventListener("click", () => {
          mainImage.src = imageUrl;
        });
        thumbnails.append(thumbnail);
      });
      gallery.append(thumbnails);
    }
    media.append(gallery);
  } else {
    const icon = document.createElement("i");
    icon.className = getProductIcon(category);
    icon.setAttribute("aria-hidden", "true");
    media.append(icon);
  }

  const metaDescription = document.querySelector('meta[name="description"]');
  const robotsMeta = document.querySelector('meta[name="robots"]');
  const ogTitle = document.querySelector('meta[property="og:title"]');
  const ogDescription = document.querySelector('meta[property="og:description"]');
  const ogImage = document.querySelector('meta[property="og:image"]');
  if (metaDescription) metaDescription.content = description;
  if (robotsMeta) robotsMeta.content = "index, follow, max-image-preview:large";
  if (ogTitle) ogTitle.content = `${title} | Syed Mahmud`;
  if (ogDescription) ogDescription.content = description;
  const canonicalUrl = `https://syedmahmud.netlify.app/listing.html?id=${encodeURIComponent(listing.id)}`;
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.append(canonical);
  }
  canonical.href = canonicalUrl;

  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement("meta");
    ogUrl.setAttribute("property", "og:url");
    document.head.append(ogUrl);
  }
  ogUrl.content = canonicalUrl;
  if (!ogImage && listing.image) {
    const imageMeta = document.createElement("meta");
    imageMeta.setAttribute("property", "og:image");
    imageMeta.content = listing.image;
    document.head.append(imageMeta);
  }

  const existingSchema = document.querySelector("[data-listing-schema]");
  if (existingSchema) {
    existingSchema.remove();
  }
  const schema = document.createElement("script");
  schema.type = "application/ld+json";
  schema.dataset.listingSchema = "";
  schema.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description,
    image: listing.image || undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: listing.price,
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Person",
        name: "Syed Mahmud",
        telephone: "+8801895282867"
      }
    }
  });
  document.head.append(schema);
}

loadListingDetailPage();

async function loadSharedDeviceListings() {
  if (!deviceEndpoint) {
    return;
  }

  try {
    const response = await fetch(`${deviceEndpoint}?t=${Date.now()}`, {
      cache: "no-store"
    });
    if (!response.ok) {
      throw new Error(`Shared listings could not be loaded (HTTP ${response.status}).`);
    }
    const payload = await response.json();
    if (payload.ok && Array.isArray(payload.listings)) {
      window.localStorage.setItem(deviceStorageKey, JSON.stringify(payload.listings));
      renderDeviceListings();
      return true;
    }
    throw new Error("The shared listing service returned an invalid response.");
  } catch (error) {
    console.warn("Using locally saved device listings:", error);
    if (deviceFeedback) {
      deviceFeedback.dataset.state = "error";
      deviceFeedback.textContent = "Shared listings are unavailable. Check that the Google Apps Script web app is deployed for everyone.";
    }
    return false;
  }
}

function createDeviceCard(listing) {
  const card = document.createElement("article");
  card.className = "device-listing-card";
  const category = getProductCategory(listing);

  const media = document.createElement("div");
  media.className = "device-listing-media";

  if (listing.image) {
    const image = document.createElement("img");
    image.src = listing.image;
    image.alt = listing.title;
    image.loading = "lazy";
    image.decoding = "async";
    media.append(image);
  } else {
    const icon = document.createElement("i");
    icon.className = getProductIcon(category);
    icon.setAttribute("aria-hidden", "true");
    media.append(icon);
  }

  const listingUrl = `listing.html?id=${encodeURIComponent(listing.id)}`;
  const mediaLink = document.createElement("a");
  mediaLink.href = listingUrl;
  mediaLink.className = "device-listing-media-link";
  mediaLink.setAttribute("aria-label", `View ${listing.title}`);
  mediaLink.append(...media.childNodes);
  media.replaceChildren(mediaLink);

  const body = document.createElement("div");
  body.className = "device-listing-body";
  const price = document.createElement("p");
  price.className = "device-listing-price";
  price.textContent = formatDevicePrice(listing.price);
  body.append(price);

  const meta = document.createElement("div");
  meta.className = "device-listing-meta";
  const type = document.createElement("span");
  type.textContent = category;
  const condition = document.createElement("span");
  condition.textContent = listing.condition;
  meta.append(type, condition);

  const title = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = listingUrl;
  titleLink.textContent = listing.title;
  title.replaceChildren(titleLink);

  const detailsText = listing.details || "Contact me for more details.";
  let details;
  if (listing.details && listing.details.length > 120) {
    details = document.createElement("details");
    details.className = "device-listing-details device-listing-more";
    const preview = document.createElement("summary");
    const previewText = document.createElement("span");
    previewText.textContent = `${listing.details.slice(0, 120).trimEnd()}...`;
    preview.append(previewText);
    const fullDetails = document.createElement("p");
    fullDetails.textContent = detailsText;
    details.append(preview, fullDetails);
  } else {
    details = document.createElement("p");
    details.className = "device-listing-details";
    details.textContent = detailsText;
  }

  const actions = document.createElement("div");
  actions.className = "device-listing-actions";
  const message = [
    `Hello Syed, I am interested in ${listing.title}.`,
    `Category: ${category}.`,
    `Price: ${formatDevicePrice(listing.price)}.`,
    `Condition: ${listing.condition}.`,
    listing.details || ""
  ].join("\n");
  const whatsapp = document.createElement("a");
  whatsapp.className = "button button-small device-listing-contact";
  whatsapp.href = `https://wa.me/${listing.phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener";
  whatsapp.append(document.createTextNode("WhatsApp seller "));
  const whatsappIcon = document.createElement("i");
  whatsappIcon.className = "bi bi-whatsapp";
  whatsapp.append(whatsappIcon);

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "device-remove-button";
  removeButton.dataset.removeListing = listing.id;
  removeButton.setAttribute("aria-label", `Remove ${listing.title}`);
  removeButton.textContent = "Remove";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "device-edit-button";
  editButton.dataset.editListing = listing.id;
  editButton.setAttribute("aria-label", `Edit ${listing.title}`);
  editButton.textContent = "Edit";

  actions.append(whatsapp);
  if (deviceAdminUnlocked) {
    actions.append(editButton, removeButton);
  }
  body.append(meta, title, details, actions);
  card.append(media, body);
  return card;
}

function renderDeviceListings() {
  if (!deviceListings) {
    return;
  }

  const listings = getDeviceListings();
  renderDeviceFilters(listings);
  const searchQuery = deviceSearch ? deviceSearch.value.trim().toLocaleLowerCase() : "";
  const filteredListings = listings.filter((listing) => {
    const matchesSearch = !searchQuery || [
        listing.title,
        listing.type,
        listing.price,
        listing.condition,
        listing.details
      ].some((value) => String(value || "").toLocaleLowerCase().includes(searchQuery));
    const matchesType = activeDeviceFilter === "all"
      || getProductCategory(listing).toLocaleLowerCase() === activeDeviceFilter;
    return matchesSearch && matchesType;
  });
  const visibleListings = filteredListings.slice();
  const sortOrder = deviceSort ? deviceSort.value : "newest";
  if (sortOrder === "price-low") {
    visibleListings.sort((first, second) => Number(first.price) - Number(second.price));
  } else if (sortOrder === "price-high") {
    visibleListings.sort((first, second) => Number(second.price) - Number(first.price));
  }

  deviceListings.replaceChildren();
  if (deviceCount) {
    deviceCount.textContent = searchQuery || activeDeviceFilter !== "all"
      ? `${visibleListings.length} of ${listings.length} listings`
      : `${listings.length} ${listings.length === 1 ? "listing" : "listings"}`;
  }

  if (!listings.length) {
    const empty = document.createElement("div");
    empty.className = "device-empty-state";
    const icon = document.createElement("i");
    icon.className = "bi bi-bag";
    const text = document.createElement("p");
    text.textContent = "No products listed yet. Please check back soon.";
    empty.append(icon, text);
    deviceListings.append(empty);
    return;
  }

  if (!visibleListings.length) {
    const empty = document.createElement("div");
    empty.className = "device-empty-state";
    const icon = document.createElement("i");
    icon.className = "bi bi-search";
    const text = document.createElement("p");
    text.textContent = "No products match your filters.";
    empty.append(icon, text);
    deviceListings.append(empty);
    return;
  }

  visibleListings.forEach((listing) => deviceListings.append(createDeviceCard(listing)));
}

function renderDeviceFilters(listings) {
  if (!deviceFilterGroup) {
    return;
  }

  const categories = [];
  const categoryKeys = new Set();
  listings.forEach((listing) => {
    const category = getProductCategory(listing);
    const key = category.toLocaleLowerCase();
    if (!categoryKeys.has(key)) {
      categories.push(category);
      categoryKeys.add(key);
    }
  });

  if (activeDeviceFilter !== "all" && !categoryKeys.has(activeDeviceFilter)) {
    activeDeviceFilter = "all";
  }

  const createFilterButton = (value, label) => {
    const button = document.createElement("button");
    const isActive = activeDeviceFilter === value;
    button.className = `device-category-filter${isActive ? " is-active" : ""}`;
    button.type = "button";
    button.dataset.deviceFilter = value;
    button.setAttribute("aria-pressed", String(isActive));
    button.textContent = label;
    return button;
  };

  deviceFilterGroup.replaceChildren(createFilterButton("all", "All products"));
  categories.forEach((category) => {
    const normalizedCategory = category.toLocaleLowerCase();
    const label = normalizedCategory === "phone"
      ? "Phones"
      : normalizedCategory === "laptop"
        ? "Laptops"
        : category;
    deviceFilterGroup.append(createFilterButton(normalizedCategory, label));
  });
}

if (deviceSearch) {
  deviceSearch.addEventListener("input", renderDeviceListings);
}

if (deviceSort) {
  deviceSort.addEventListener("change", renderDeviceListings);
}

if (deviceFilterGroup) {
  deviceFilterGroup.addEventListener("click", (event) => {
    const filterButton = event.target.closest("[data-device-filter]");
    if (!filterButton) {
      return;
    }
    activeDeviceFilter = filterButton.dataset.deviceFilter || "all";
    renderDeviceListings();
  });
}

if (deviceListings) {
  deviceListings.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-listing]");
    if (editButton) {
      const listing = getDeviceListings()
        .find((item) => String(item.id) === editButton.dataset.editListing);
      if (!listing) {
        if (deviceFeedback) {
          deviceFeedback.dataset.state = "error";
          deviceFeedback.textContent = "This listing is no longer available. Refresh the listings and try again.";
        }
        return;
      }
      startDeviceListingEdit(listing);
      return;
    }

    const removeButton = event.target.closest("[data-remove-listing]");
    if (!removeButton) {
      return;
    }

    const currentListings = getDeviceListings();
    const removedListing = currentListings.find((listing) => listing.id === removeButton.dataset.removeListing);
    const nextListings = currentListings.filter((listing) => listing.id !== removeButton.dataset.removeListing);
    if (saveDeviceListings(nextListings)) {
      renderDeviceListings();
      if (removedListing && deviceEndpoint) {
        const payload = new URLSearchParams({
          action: "deleteDeviceListing",
          title: removedListing.title,
          phone: removedListing.phone
        });
        fetch(deviceEndpoint, {
          method: "POST",
          mode: "no-cors",
          body: payload
        }).catch((error) => {
          console.error("Shared device listing could not be removed:", error);
        });
      }
      if (deviceFeedback) {
        deviceFeedback.dataset.state = "success";
        deviceFeedback.textContent = "Listing removed.";
      }
    }
  });
}

function readAndCompressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const source = new Image();
      source.onload = () => {
        const maxDimension = 600;
        const scale = Math.min(1, maxDimension / Math.max(source.width, source.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(source.width * scale);
        canvas.height = Math.round(source.height * scale);
        const context = canvas.getContext("2d");
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.55));
      };
      source.onerror = () => reject(new Error("An image could not be read."));
      source.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("An image could not be read."));
    reader.readAsDataURL(file);
  });
}

if (devicePostForm) {
  devicePostForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!devicePostForm.reportValidity()) {
      return;
    }

    const formData = new FormData(devicePostForm);
    const imageInput = devicePostForm.querySelector("#device-image");
    const imageFiles = imageInput && imageInput.files ? Array.from(imageInput.files).slice(0, 5) : [];
    const listings = getDeviceListings();
    const isEditing = deviceEditingListingId !== null;
    const editingListing = isEditing
      ? listings.find((listing) => String(listing.id) === deviceEditingListingId)
      : null;

    if (isEditing && !editingListing) {
      if (deviceFeedback) {
        deviceFeedback.dataset.state = "error";
        deviceFeedback.textContent = "This listing is no longer available. Refresh the listings and try again.";
      }
      return;
    }

    if (imageFiles.some((file) => file.size > 5 * 1024 * 1024)) {
      if (deviceFeedback) {
        deviceFeedback.dataset.state = "error";
        deviceFeedback.textContent = "Please choose images smaller than 5 MB each.";
      }
      return;
    }

    const finishPost = (images) => {
      const listingImages = imageFiles.length
        ? images
        : editingListing
          ? deviceEditingImages
          : images;
      const image = JSON.stringify(listingImages);
      const selectedCategory = String(formData.get("type"));
      const customCategory = String(formData.get("customType") || "").trim();
      const listing = {
        id: editingListing ? editingListing.id : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        title: String(formData.get("title")).trim(),
        type: selectedCategory === "Other" ? customCategory : selectedCategory,
        price: String(formData.get("price")),
        condition: String(formData.get("condition")),
        details: String(formData.get("details")).trim(),
        phone: String(formData.get("phone")).trim(),
        image,
        images: listingImages
      };

      const nextListings = editingListing
        ? listings.map((item) => String(item.id) === String(editingListing.id) ? listing : item)
        : [listing, ...listings];
      if (!saveDeviceListings(nextListings)) {
        if (deviceFeedback) {
          deviceFeedback.dataset.state = "error";
          deviceFeedback.textContent = "The listing is too large or browser storage is unavailable.";
        }
        return;
      }

      resetDevicePostForm();
      renderDeviceListings();

      if (deviceEndpoint) {
        const payload = new URLSearchParams({
          action: isEditing ? "updateDeviceListing" : "deviceListing",
          title: listing.title,
          type: listing.type,
          price: listing.price,
          condition: listing.condition,
          details: listing.details,
          phone: listing.phone,
          image: listing.image,
          images: JSON.stringify(listing.images)
        });
        if (editingListing) {
          payload.set("id", String(editingListing.id));
          payload.set("previousTitle", editingListing.title);
          payload.set("previousPhone", editingListing.phone);
        }
        if (isEditing && deviceFeedback) {
          deviceFeedback.dataset.state = "pending";
          deviceFeedback.textContent = "Saving listing changes...";
        }
        const updateController = isEditing ? new AbortController() : null;
        const updateTimeout = updateController
          ? window.setTimeout(() => updateController.abort(), 15000)
          : null;
        const requestOptions = {
          method: "POST",
          mode: "no-cors",
          body: payload
        };
        if (updateController) {
          requestOptions.signal = updateController.signal;
        }
        fetch(deviceEndpoint, requestOptions).then(async () => {
          for (let attempt = 0; attempt < (isEditing ? 5 : 4); attempt++) {
            await new Promise((resolve) => window.setTimeout(resolve, 1000 * (attempt + 1)));
            const loaded = await loadSharedDeviceListings();
            if (!isEditing && loaded) {
              break;
            }
            if (isEditing && loaded) {
              const sharedListing = getDeviceListings()
                .find((item) => String(item.id) === String(listing.id));
              const saved = sharedListing
                && sharedListing.title === listing.title
                && sharedListing.type === listing.type
                && String(sharedListing.price).replace(/,/g, "") === listing.price
                && sharedListing.condition === listing.condition
                && sharedListing.details === (listing.details || "Contact me for more details.")
                && sharedListing.phone === listing.phone;
              if (saved) {
                if (deviceFeedback) {
                  deviceFeedback.dataset.state = "success";
                  deviceFeedback.textContent = "Listing changes saved.";
                }
                return;
              }
            }
          }
          if (isEditing && deviceFeedback) {
            deviceFeedback.dataset.state = "error";
            deviceFeedback.textContent = "The shared store did not confirm the update. Deploy the latest Apps Script version and try again.";
          }
        }).catch((error) => {
          console.error("Shared device listing could not be submitted:", error);
          if (isEditing && deviceFeedback) {
            deviceFeedback.dataset.state = "error";
            deviceFeedback.textContent = "The listing update could not be sent. Please try again.";
          }
        }).finally(() => {
          if (updateTimeout) {
            window.clearTimeout(updateTimeout);
          }
        });
      }

      if (deviceFeedback) {
        if (!isEditing || !deviceEndpoint) {
          deviceFeedback.dataset.state = "success";
          deviceFeedback.textContent = deviceEndpoint
            ? "Your listing was submitted for shared viewing."
            : isEditing
              ? "Your listing was updated in this browser."
              : "Your listing is live in this browser.";
        }
      }
    };

    if (imageFiles.length) {
      Promise.all(imageFiles.map(readAndCompressImage)).then(finishPost).catch((error) => {
        if (deviceFeedback) {
          deviceFeedback.dataset.state = "error";
          deviceFeedback.textContent = error.message || "The selected images could not be read.";
        }
      });
    } else {
      finishPost([]);
    }
  });
}

try {
  deviceAdminUnlocked = window.sessionStorage.getItem(deviceAdminSessionKey) === "unlocked";
} catch (error) {
  deviceAdminUnlocked = false;
}

if (deviceAdminUnlocked && devicePostForm) {
  devicePostForm.hidden = false;
  if (deviceAdminLock) {
    deviceAdminLock.innerHTML = '<i class="bi bi-unlock"></i> Logout';
  }
} else if (new URL(window.location.href).searchParams.get("admin") === "1" && devicePostForm) {
  unlockDeviceAdmin();
}

renderDeviceListings();
loadSharedDeviceListings();
/* LIVE DEVICE MARKETPLACE END */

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
