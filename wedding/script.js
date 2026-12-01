
const RSVP_STORAGE_KEY = "wedding-rsvp-entries-v1";

const weddingDate = new Date("2027-12-05T16:00:00+06:00").getTime();
const countdownElements = {
    days: document.getElementById("countdown-days"),
    hours: document.getElementById("countdown-hours"),
    minutes: document.getElementById("countdown-minutes"),
    seconds: document.getElementById("countdown-seconds")
};

const updateCountdown = () => {
    const timeLeft = weddingDate - Date.now();

    if (timeLeft <= 0) {
        Object.values(countdownElements).forEach(element => {
            element.textContent = "00";
        });
        document.getElementById("countdown-message").hidden = false;
        return;
    }

    countdownElements.days.textContent = Math.floor(timeLeft / 86400000);
    countdownElements.hours.textContent = String(
        Math.floor((timeLeft % 86400000) / 3600000)
    ).padStart(2, "0");
    countdownElements.minutes.textContent = String(
        Math.floor((timeLeft % 3600000) / 60000)
    ).padStart(2, "0");
    countdownElements.seconds.textContent = String(
        Math.floor((timeLeft % 60000) / 1000)
    ).padStart(2, "0");
};

updateCountdown();
window.setInterval(updateCountdown, 1000);

const getRsvpEntries = () => {
    try {
        return JSON.parse(localStorage.getItem(RSVP_STORAGE_KEY)) || [];
    } catch (_) {
        return [];
    }
};

const attendanceSelect = document.getElementById("attendance");
const guestCountSelect = document.getElementById("guest-count");

attendanceSelect.addEventListener("change", () => {
    guestCountSelect.disabled = attendanceSelect.value !== "yes";
});

document.getElementById("rsvp-form").addEventListener("reset", () => {
    guestCountSelect.disabled = false;
});

// Подтверждение присутствия
document.getElementById("rsvp-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("guest-name").value.trim();
    const attendance = attendanceSelect.value;
    const guestCount = attendance === "yes"
        ? Number(guestCountSelect.value)
        : 0;
    const status = document.getElementById("rsvp-status");

    if (!name) return;

    const entries = getRsvpEntries();
    const normalizedName = name.toLocaleLowerCase();
    const existingIndex = entries.findIndex(
        entry => entry.name.toLocaleLowerCase() === normalizedName
    );
    const entry = {
        id: existingIndex >= 0 ? entries[existingIndex].id : crypto.randomUUID(),
        name,
        attendance,
        guestCount,
        submittedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
        entries[existingIndex] = entry;
    } else {
        entries.unshift(entry);
    }

    localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(entries));
    status.textContent = "Рахмат! Жообуңуз сакталды.";
    status.className = "rsvp-success";
    this.reset();

    const modal = document.getElementById("success-modal");
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("success-modal--visible"));
});

document.getElementById("close-success").addEventListener("click", () => {
    const modal = document.getElementById("success-modal");
    modal.classList.remove("success-modal--visible");
    window.setTimeout(() => {
        modal.hidden = true;
    }, 250);
});


// Появление текста и фотографий при прокрутке
const photoRevealElements = document.querySelectorAll(
    ".photo-gallery"
);

const textRevealElements = document.querySelectorAll(
    ".invitation p, .invitation h1, .invitation h2, .date span, .names span, .names b, " +
    ".calendar small, .calendar strong, .countdown-unit, .event, .map-link, .scroll, " +
    "footer small, .rsvp button"
);

const delaysByParent = new Map();

textRevealElements.forEach(element => {
    const parent = element.parentElement;
    const delay = delaysByParent.get(parent) || 0;
    element.style.setProperty("--text-reveal-delay", `${delay}ms`);
    delaysByParent.set(parent, delay + 30);
    element.classList.add("text-reveal");
});

photoRevealElements.forEach(element => {
    element.classList.add("reveal");
});

const observeOnce = (elements, visibleClass) => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add(visibleClass);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08
    });

    elements.forEach(element => {
        observer.observe(element);
    });
};

observeOnce(photoRevealElements, "show");
observeOnce(textRevealElements, "text-visible");



