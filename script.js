// ============ MODAL FUNCTIONS ============
const bookingModal = document.getElementById("bookingModal");
const bookingForm = document.getElementById("bookingForm");

function openBookingModal() {
  bookingModal.style.display = "block";
  document.body.style.overflow = "hidden";
}

function closeBookingModal() {
  bookingModal.style.display = "none";
  document.body.style.overflow = "auto";
  bookingForm.reset();
  document.getElementById("successMessage").classList.remove("show");
}

// Close modal when clicking outside
window.onclick = function (event) {
  if (event.target === bookingModal) {
    closeBookingModal();
  }
};

// ============ FORM VALIDATION & SUBMISSION ============
const phonePatterns = {
  ES: {
    regex: /^(\+34)?[6789]\d{8}$/,
    placeholder: "Enter Number",
    format: "Spanish (+34)",
  },
  FR: {
    regex: /^(\+33)?[1-9]\d{8}$/,
    placeholder: "Enter Number",
    format: "French (+33)",
  },
  DE: {
    regex: /^(\+49)?[1-9]\d{6,11}$/,
    placeholder: "Enter Number",
    format: "German (+49)",
  },
  IT: {
    regex: /^(\+39)?[0-9]{6,11}$/,
    placeholder: "Enter Number",
    format: "Italian (+39)",
  },
  PT: {
    regex: /^(\+351)?[2-9]\d{8}$/,
    placeholder: "Enter Number",
    format: "Portuguese (+351)",
  },
  GB: {
    regex: /^(\+44)?[0-9]{10}$/,
    placeholder: "Enter Number",
    format: "UK (+44)",
  },
  US: {
    regex: /^(\+1)?[2-9]\d{2}[2-9]\d{6}$/,
    placeholder: "Enter Number",
    format: "US (+1)",
  },
  CA: {
    regex: /^(\+1)?[2-9]\d{2}[2-9]\d{6}$/,
    placeholder: "Enter Number",
    format: "Canada (+1)",
  },
  MX: {
    regex: /^(\+52)?[1-9]\d{9}$/,
    placeholder: "Enter Number",
    format: "Mexico (+52)",
  },
  BR: {
    regex: /^(\+55)?[1-9]\d{8,9}$/,
    placeholder: "Enter Number",
    format: "Brazil (+55)",
  },
};

function normalizePhoneNumber(value) {
  return value.replace(/[\s\-()]/g, "");
}

function getCountrySelectElement() {
  return (
    document.querySelector(".country-prefix") ||
    document.querySelector('select[name="country"]') ||
    document.getElementById("country")
  );
}

function updatePhoneFormat() {
  const countrySelect = getCountrySelectElement();
  const phoneInput = document.getElementById("phone");

  if (!countrySelect || !phoneInput) return;

  const country = countrySelect.value;
  if (country && phonePatterns[country]) {
    phoneInput.placeholder = phonePatterns[country].placeholder;
  } else {
    phoneInput.placeholder = "Please enter phone number";
  }
}

function validateForm() {
  let isValid = true;

  // Validate name (must have first and last name - at least one space)
  const name = document.getElementById("name").value.trim();
  const nameError = document.getElementById("nameError");
  const nameParts = name.split(" ");
  if (
    name === "" ||
    nameParts.length < 2 ||
    nameParts[0] === "" ||
    nameParts[1] === ""
  ) {
    nameError.textContent = "Please enter both first and last name";
    nameError.classList.add("show");
    isValid = false;
  } else {
    nameError.classList.remove("show");
  }

  // Validate email
  const email = document.getElementById("email").value.trim();
  const emailError = document.getElementById("emailError");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    emailError.classList.add("show");
    isValid = false;
  } else {
    emailError.classList.remove("show");
  }

  // Validate phone (based on selected country)
  const phone = normalizePhoneNumber(document.getElementById("phone").value);
  const countrySelect = getCountrySelectElement();
  const country = countrySelect ? countrySelect.value : "";
  const phoneError = document.getElementById("phoneError");
  const countryError = document.getElementById("countryError");

  if (phone === "") {
    phoneError.textContent = "Please enter a phone number";
    phoneError.classList.add("show");
    isValid = false;
  } else if (!country) {
    if (countryError) {
      countryError.classList.add("show");
    }
    isValid = false;
  } else {
    if (countryError) {
      countryError.classList.remove("show");
    }

    if (!phonePatterns[country].regex.test(phone)) {
      phoneError.textContent = `Please enter a valid ${phonePatterns[country].format} number`;
      phoneError.classList.add("show");
      isValid = false;
    } else {
      phoneError.classList.remove("show");
    }
  }

  // Validate admission (REQUIRED)
  const admission = document.getElementById("admission").value;
  const admissionError = document.getElementById("admissionError");
  if (admission === "") {
    admissionError.classList.add("show");
    isValid = false;
  } else {
    admissionError.classList.remove("show");
  }

  // Treatment is optional - no validation needed

  // Validate date
  const date = document.getElementById("date").value;
  const dateError = document.getElementById("dateError");
  if (date === "") {
    dateError.classList.add("show");
    isValid = false;
  } else {
    dateError.classList.remove("show");
  }

  // Validate time (must be within opening hours: 10 AM - 9 PM)
  const time = document.getElementById("time").value;
  const timeError = document.getElementById("timeError");
  if (time === "") {
    timeError.textContent = "Please select a time";
    timeError.classList.add("show");
    isValid = false;
  } else {
    const [hours, minutes] = time.split(":").map(Number);
    const timeInMinutes = hours * 60 + minutes;
    const openTime = 10 * 60; // 10:00 AM
    const closeTime = 21 * 60; // 9:00 PM

    if (timeInMinutes < openTime || timeInMinutes >= closeTime) {
      timeError.textContent =
        "Please select a time between 10:00 AM and 9:00 PM";
      timeError.classList.add("show");
      isValid = false;
    } else {
      timeError.classList.remove("show");
    }
  }

  return isValid;
}

function submitBooking(event) {
  event.preventDefault();

  if (validateForm()) {
    // Hide form and show success message
    document.getElementById("successMessage").classList.add("show");
    bookingForm.style.display = "none";

    // Reset after 3 seconds
    setTimeout(() => {
      closeBookingModal();
      bookingForm.style.display = "block";
    }, 3000);
  }
}

// ============ PRICE CALCULATOR ============
const admissionPrices = {
  general: 35,
  "full-day": 60,
  evening: 45,
  wellness: 140,
  couples: 280,
};

const treatmentPrices = {
  "swedish-massage": 60,
  "hot-stone": 75,
  "deep-tissue": 80,
  "hydrating-facial": 70,
  "anti-aging": 90,
  wellness: 140,
  couples: 280,
};

const durationMultipliers = {
  30: 0.6,
  60: 1,
  90: 1.4,
};

function updatePrice() {
  const admission = document.getElementById("admission").value;
  const treatment = document.getElementById("treatment").value;
  const duration = document.getElementById("duration").value;
  const priceDisplay = document.getElementById("priceDisplay");

  let totalPrice = 0;

  // Add admission price (required)
  if (admission) {
    totalPrice += admissionPrices[admission];
  }

  // Add treatment price if selected (optional)
  if (treatment && duration) {
    const basePrice = treatmentPrices[treatment];
    const multiplier = durationMultipliers[duration];
    const treatmentPrice = Math.round(basePrice * multiplier);
    totalPrice += treatmentPrice;
  }

  priceDisplay.textContent = "€" + totalPrice;
}

// ============ FILTER FUNCTIONALITY ============
const filterButtons = document.querySelectorAll(".filter-btn");
const serviceCards = document.querySelectorAll(".service-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    // Remove active class from all buttons
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    // Add active class to clicked button
    button.classList.add("active");

    const filterValue = button.getAttribute("data-filter");

    // STEP 1: Fade out ALL cards uniformly
    serviceCards.forEach((card) => {
      card.style.opacity = "0";
      card.style.transform = "translateY(20px)";
    });

    // STEP 2: After fade out, remove hidden from cards to show, then fade in
    setTimeout(() => {
      serviceCards.forEach((card) => {
        const shouldShow =
          filterValue === "all" ||
          card.getAttribute("data-category") === filterValue;

        if (shouldShow) {
          card.classList.remove("hidden");
          // Trigger reflow
          void card.offsetHeight;
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        } else {
          card.classList.add("hidden");
        }
      });
    }, 300);
  });
});

// ============ TESTIMONIALS SLIDER ============
let currentTestimonial = 0;

const testimonials = document.querySelectorAll(".testimonial");
const testimonialsContainer = document.querySelector(".testimonials-container");

function showTestimonial(index) {
  testimonialsContainer.style.transform = `translateX(-${index * 100}%)`;
}

function nextTestimonial() {
  currentTestimonial = (currentTestimonial + 1) % testimonials.length;
  showTestimonial(currentTestimonial);
}

function previousTestimonial() {
  currentTestimonial =
    (currentTestimonial - 1 + testimonials.length) % testimonials.length;
  showTestimonial(currentTestimonial);
}

// ============ FACILITIES SLIDER ============
let currentFacility = 0;
const facilitySlides = document.querySelectorAll(".facility-slide");
const facilityDots = document.getElementById("facilityDots");

// Create dots
function createFacilityDots() {
  facilitySlides.forEach((_, index) => {
    const dot = document.createElement("div");
    dot.classList.add("dot");
    if (index === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goToFacility(index));
    facilityDots.appendChild(dot);
  });
}

function showFacility(index) {
  const dots = document.querySelectorAll(".dot");
  facilitySlides.forEach((slide, i) => {
    slide.style.opacity = i === index ? "1" : "0";
    slide.style.display = i === index ? "block" : "none";
  });
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
}

function nextFacility() {
  currentFacility = (currentFacility + 1) % facilitySlides.length;
  showFacility(currentFacility);
}

function previousFacility() {
  currentFacility =
    (currentFacility - 1 + facilitySlides.length) % facilitySlides.length;
  showFacility(currentFacility);
}

function goToFacility(index) {
  currentFacility = index;
  showFacility(currentFacility);
}

// ============ SCROLL-BASED FADE-IN ANIMATION ============
function observeScrollElements() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    },
  );

  document.querySelectorAll(".scroll-fade").forEach((el) => {
    observer.observe(el);
  });
}

// ============ INITIALIZATION ============
document.addEventListener("DOMContentLoaded", () => {
  observeScrollElements();
  createFacilityDots();
  showFacility(0);

  // Set minimum date to today
  const dateInput = document.getElementById("date");
  const today = new Date().toISOString().split("T")[0];
  dateInput.setAttribute("min", today);

  // Initialize and maintain phone placeholder from selected country
  updatePhoneFormat();

  // Hamburger menu functionality
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("mobile-open");
  });

  // Close menu when clicking on a link
  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      navLinks.classList.remove("mobile-open");
    });
  });
});
