const notesEl = document.getElementById("notes");
const rateEl = document.getElementById("rate");
const clientEl = document.getElementById("clientName");
const currencyEl = document.getElementById("currency");
const errorEl = document.getElementById("error");

const clientOut = document.getElementById("clientOut");
const totalHoursOut = document.getElementById("totalHours");
const totalAmountOut = document.getElementById("totalAmount");
const lineItemsOut = document.getElementById("lineItems");

const generateBtn = document.getElementById("generate");
const copyLinesBtn = document.getElementById("copyLines");
const copyTotalsBtn = document.getElementById("copyTotals");
const loadExampleBtn = document.getElementById("loadExample");
const clearBtn = document.getElementById("clearAll");

const exampleNotes = `Landing page revisions | 2.5 | Updated hero + pricing copy
Client kickoff call | 1 | Agenda + next steps
Analytics audit | 3 | GA4 events + report`;

function showError(message) {
  if (!message) {
    errorEl.classList.add("hidden");
    errorEl.textContent = "";
    return;
  }
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

function parseNotes(raw) {
  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) {
    return { error: "Add at least one time entry." };
  }

  const entries = [];

  for (const line of lines) {
    const parts = line.split("|").map((part) => part.trim());
    if (parts.length < 2) {
      return { error: `Line "${line}" needs at least Task | Hours.` };
    }
    const [task, hoursRaw, notes] = parts;
    const hours = Number(hoursRaw);
    if (!task || Number.isNaN(hours)) {
      return { error: `Line "${line}" has invalid hours.` };
    }
    entries.push({ task, hours, notes: notes || "" });
  }

  return { entries };
}

function formatCurrency(amount, symbol) {
  return `${symbol}${amount.toFixed(2)}`;
}

function buildOutput(entries, rate, symbol) {
  const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0);
  const totalAmount = totalHours * rate;

  const lines = entries.map((entry) => {
    const lineAmount = entry.hours * rate;
    const notesSuffix = entry.notes ? ` — ${entry.notes}` : "";
    return `${entry.task} | ${entry.hours.toFixed(2)} hrs | ${formatCurrency(lineAmount, symbol)}${notesSuffix}`;
  });

  return {
    totalHours,
    totalAmount,
    lineItems: lines.join("\n"),
  };
}

function generate() {
  const clientName = clientEl.value.trim() || "Client";
  const rate = Number(rateEl.value);
  const currency = currencyEl.value;

  if (!rate || rate <= 0) {
    showError("Set a valid hourly rate.");
    return;
  }

  const parsed = parseNotes(notesEl.value);
  if (parsed.error) {
    showError(parsed.error);
    return;
  }

  const output = buildOutput(parsed.entries, rate, currency);

  clientOut.textContent = clientName;
  totalHoursOut.textContent = output.totalHours.toFixed(2);
  totalAmountOut.textContent = formatCurrency(output.totalAmount, currency);
  lineItemsOut.textContent = output.lineItems;
  showError("");
}

function copyText(text) {
  if (!text) return;
  navigator.clipboard.writeText(text).catch(() => {
    alert("Copy failed. Please copy manually.");
  });
}

copyLinesBtn.addEventListener("click", () => {
  copyText(lineItemsOut.textContent);
});

copyTotalsBtn.addEventListener("click", () => {
  const totals = `Total hours: ${totalHoursOut.textContent}\nTotal amount: ${totalAmountOut.textContent}`;
  copyText(totals);
});

generateBtn.addEventListener("click", generate);

loadExampleBtn.addEventListener("click", () => {
  notesEl.value = exampleNotes;
});

clearBtn.addEventListener("click", () => {
  notesEl.value = "";
  rateEl.value = "";
  clientEl.value = "";
  clientOut.textContent = "—";
  totalHoursOut.textContent = "0";
  totalAmountOut.textContent = "$0";
  lineItemsOut.textContent = "No line items yet.";
  showError("");
});
