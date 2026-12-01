const STORAGE_KEY = "wedding-rsvp-entries-v1";

const getEntries = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (_) {
        return [];
    }
};

const saveEntries = entries => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    renderEntries();
};

const entriesElement = document.getElementById("entries");
const searchElement = document.getElementById("search");
const newResponseBadge = document.getElementById("new-response-badge");
let previousEntryCount = getEntries().length;

const isAccepted = entry =>
    entry.attendance === "yes" || entry.attendance === "Да, с удовольствием!";
const isDeclined = entry =>
    entry.attendance === "no" || entry.attendance === "К сожалению, не смогу";

const formatDate = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
};

const escapeHtml = value => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const renderEntries = () => {
    const entries = getEntries();
    const accepted = entries.filter(isAccepted);
    const declined = entries.filter(isDeclined);

    document.getElementById("total-guests").textContent =
        accepted.reduce((sum, entry) => sum + Number(entry.guestCount || 0), 0);
    document.getElementById("accepted-count").textContent = accepted.length;
    document.getElementById("declined-count").textContent = declined.length;

    if (entries.length > previousEntryCount) {
        newResponseBadge.hidden = false;
    }
    previousEntryCount = entries.length;

    const query = searchElement.value.trim().toLocaleLowerCase();
    const filtered = entries.filter(entry =>
        entry.name.toLocaleLowerCase().includes(query)
    );

    if (!filtered.length) {
        entriesElement.innerHTML =
            '<tr><td class="empty" colspan="5">Ответов пока нет</td></tr>';
        return;
    }

    entriesElement.innerHTML = filtered.map(entry => `
        <tr>
            <td>${escapeHtml(entry.name)}</td>
            <td>${isAccepted(entry) ? "Катышам" : "Катыша албайм"}</td>
            <td>${isAccepted(entry) ? entry.guestCount : "—"}</td>
            <td>${formatDate(entry.submittedAt)}</td>
            <td><button class="delete-entry" type="button" data-id="${entry.id}">Удалить</button></td>
        </tr>
    `).join("");
};

searchElement.addEventListener("input", renderEntries);

entriesElement.addEventListener("click", event => {
    const button = event.target.closest(".delete-entry");
    if (!button) return;
    saveEntries(getEntries().filter(entry => entry.id !== button.dataset.id));
});

document.getElementById("clear-entries").addEventListener("click", () => {
    if (!confirm("Удалить все ответы гостей?")) return;
    saveEntries([]);
});

document.getElementById("export-csv").addEventListener("click", () => {
    const entries = getEntries();
    const rows = [
        ["Имя", "Ответ", "Количество гостей", "Дата"],
        ...entries.map(entry => [
            entry.name,
            isAccepted(entry) ? "Катышам" : "Катыша албайм",
            isAccepted(entry) ? entry.guestCount : 0,
            formatDate(entry.submittedAt)
        ])
    ];
    const csv = "\uFEFF" + rows.map(row =>
        row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")
    ).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "wedding-rsvp.csv";
    link.click();
    URL.revokeObjectURL(url);
});

window.addEventListener("storage", renderEntries);
renderEntries();
