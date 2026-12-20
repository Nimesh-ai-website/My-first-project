"use strict";

const STORAGE_KEY = "janKalyanDemoApplications";
const applicationForm = document.getElementById("applicationForm");
const trackForm = document.getElementById("trackForm");
const toast = document.getElementById("toast");
const menuButton = document.getElementById("menuButton");
const mainNav = document.getElementById("mainNav");
const successPanel = document.getElementById("successPanel");
const trackResult = document.getElementById("trackResult");
const trackError = document.getElementById("trackError");
const submitButton = document.getElementById("submitApplication");
let applications = [];
let storageReady = false;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3600);
}

function initializeStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        throw new Error("Saved application data is not a list.");
      }
      applications = parsed;
    }
    storageReady = true;
  } catch (error) {
    submitButton.disabled = true;
    submitButton.title = "Browser storage is unavailable or invalid.";
    const storageNote = document.querySelector(".storage-note");
    storageNote.classList.add("storage-error");
    storageNote.textContent = "Saved data could not be read in this browser. Application submission is disabled. Check your browser storage settings.";
    console.error("Could not load saved demo applications:", error);
  }
}

function persistApplications(nextApplications) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextApplications));
    applications = nextApplications;
    return true;
  } catch (error) {
    console.error("Could not save demo application:", error);
    showToast("The application could not be saved. Check whether browser storage is available.");
    return false;
  }
}

function createApplicationId() {
  const year = new Date().getFullYear();
  let id;
  do {
    id = `JKY-${year}-${String(Math.floor(Math.random() * 1000000)).padStart(6, "0")}`;
  } while (applications.some(application => application.id === id));
  return id;
}

function hideTrackFeedback() {
  trackError.classList.add("hidden");
  trackResult.classList.add("hidden");
  trackResult.replaceChildren();
}

initializeStorage();

applicationForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!storageReady) {
    showToast("Browser storage is unavailable; the application cannot be saved.");
    return;
  }

  const formData = new FormData(applicationForm);
  const application = {
    id: createApplicationId(),
    applicantName: String(formData.get("applicantName")).trim(),
    mobile: String(formData.get("mobile")).trim(),
    district: String(formData.get("district")),
    applicantType: String(formData.get("applicantType")),
    purpose: String(formData.get("purpose")).trim(),
    status: "Received (Demo)",
    submittedAt: new Date().toISOString()
  };

  if (!persistApplications([...applications, application])) return;

  document.getElementById("successApplicationId").textContent = application.id;
  successPanel.classList.remove("hidden");
  applicationForm.classList.add("hidden");
  successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  applicationForm.reset();
  hideTrackFeedback();
  document.getElementById("trackId").value = application.id;
  document.getElementById("trackMobile").value = application.mobile;
  showToast("Demo application saved in this browser.");
});

document.getElementById("applyAnother").addEventListener("click", () => {
  successPanel.classList.add("hidden");
  applicationForm.classList.remove("hidden");
  applicationForm.scrollIntoView({ behavior: "smooth", block: "start" });
  document.getElementById("applicantName").focus();
});

trackForm.addEventListener("submit", event => {
  event.preventDefault();
  hideTrackFeedback();
  if (!storageReady) {
    trackError.textContent = "No data saved in this browser is available.";
    trackError.classList.remove("hidden");
    return;
  }

  const id = document.getElementById("trackId").value.trim().toUpperCase();
  const mobile = document.getElementById("trackMobile").value.trim();
  const application = applications.find(item =>
    item.id.toUpperCase() === id && item.mobile === mobile
  );

  if (!application) {
    trackError.textContent = "No match found for this application ID and phone number. Check the details saved in this browser.";
    trackError.classList.remove("hidden");
    return;
  }

  const result = document.createElement("div");
  result.className = "result-details";
  const heading = document.createElement("strong");
  heading.textContent = application.applicantName;
  const meta = document.createElement("span");
  meta.textContent = `${application.id} · ${application.district} · ${new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium"
  }).format(new Date(application.submittedAt))}`;
  const status = document.createElement("b");
  status.textContent = application.status;
  const disclaimer = document.createElement("small");
  disclaimer.textContent = "This is a demo status; your application has not been submitted to any government department.";
  result.append(heading, meta, status, disclaimer);
  trackResult.append(result);
  trackResult.classList.remove("hidden");
});

trackForm.addEventListener("input", hideTrackFeedback);

menuButton.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-link, .hero-actions a, .text-link, .header-button").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});
