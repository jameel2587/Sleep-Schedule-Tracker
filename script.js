const form = document.getElementById("sleepForm");
const dateInput = document.getElementById("sleepDate");
const bedtimeInput = document.getElementById("bedtime");
const wakeInput = document.getElementById("wakeTime");
const historyBody = document.getElementById("historyBody");
const message = document.getElementById("message");
const recordCount = document.getElementById("recordCount");
const lastDuration = document.getElementById("lastDuration");
const clearButton = document.getElementById("clearRecords");

const today = new Date();
dateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

let records = [];
try {
  records = JSON.parse(localStorage.getItem("sleepTrackerRecords") || "[]");
  if (!Array.isArray(records)) records = [];
} catch (error) {
  records = [];
}

function calculateDuration(bedtime, wakeTime) {
  const [bedHour, bedMinute] = bedtime.split(":").map(Number);
  const [wakeHour, wakeMinute] = wakeTime.split(":").map(Number);
  let bed = bedHour * 60 + bedMinute;
  let wake = wakeHour * 60 + wakeMinute;
  if (wake <= bed) wake += 24 * 60;
  return wake - bed;
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins ? `${hours}h ${mins}m` : `${hours}h`;
}

function displayTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function saveRecords() {
  localStorage.setItem("sleepTrackerRecords", JSON.stringify(records));
}

function renderRecords() {
  recordCount.textContent = records.length;
  lastDuration.textContent = records.length
    ? formatDuration(records[0].duration)
    : "—";

  if (!records.length) {
    historyBody.innerHTML = '<tr class="empty-row"><td colspan="6">No records yet. Add your first sleep record above.</td></tr>';
    return;
  }

  historyBody.innerHTML = "";
  records.forEach((record) => {
    const row = document.createElement("tr");
    const date = document.createElement("td");
    date.textContent = record.date;
    const bed = document.createElement("td");
    bed.textContent = displayTime(record.bedtime);
    const wake = document.createElement("td");
    wake.textContent = displayTime(record.wakeTime);
    const duration = document.createElement("td");
    duration.textContent = formatDuration(record.duration);
    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = `status ${record.duration >= 7 * 60 ? "good" : "short"}`;
    status.textContent = record.duration >= 7 * 60 ? "Goal reached" : "Below 7 hours";
    statusCell.appendChild(status);
    const action = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete record for ${record.date}`);
    deleteButton.addEventListener("click", () => {
      records = records.filter((item) => item.id !== record.id);
      saveRecords();
      renderRecords();
    });
    action.appendChild(deleteButton);
    [date, bed, wake, duration, statusCell, action].forEach((cell) => row.appendChild(cell));
    historyBody.appendChild(row);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const date = dateInput.value;
  const bedtime = bedtimeInput.value;
  const wakeTime = wakeInput.value;
  if (!date || !bedtime || !wakeTime) {
    message.textContent = "Please fill in all fields.";
    return;
  }

  const duration = calculateDuration(bedtime, wakeTime);
  if (duration <= 0 || duration > 24 * 60) {
    message.textContent = "Please check your bedtime and wake-up time.";
    return;
  }

  records = records.filter((record) => record.date !== date);
  records.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    date, bedtime, wakeTime, duration
  });
  records.sort((a, b) => b.date.localeCompare(a.date));
  saveRecords();
  renderRecords();
  message.textContent = `Saved! You recorded ${formatDuration(duration)} of sleep.`;
});

clearButton.addEventListener("click", () => {
  if (!records.length) {
    message.textContent = "There are no records to clear.";
    return;
  }
  if (confirm("Delete all saved sleep records?")) {
    records = [];
    saveRecords();
    renderRecords();
    message.textContent = "Sleep history cleared.";
  }
});

renderRecords();
