
// ==========================================
// NOVA CALCULATOR + COLOUR STUDIO
// ==========================================

// ---------- ELEMENTS ----------

const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");
const keypad = document.getElementById("keypad");

const historyList = document.getElementById("historyList");
const historyCount = document.getElementById("historyCount");

const clearHistoryButton = document.getElementById("clearHistory");
const copyButton = document.getElementById("copyButton");

const paletteGrid = document.getElementById("paletteGrid");
const colorPicker = document.getElementById("colorPicker");
const hexInput = document.getElementById("hexInput");
const colorPreview = document.getElementById("colorPreview");
const hexError = document.getElementById("hexError");

const applyColorButton = document.getElementById("applyColor");
const resetThemeButton = document.getElementById("resetTheme");
const currentThemeName = document.getElementById("currentThemeName");
const themeToggle = document.getElementById("themeToggle");

const studio = document.getElementById("studio");
const toast = document.getElementById("toast");

// ---------- COLOR PALETTES ----------

const palettes = [
  {
    name: "Cyber Cyan",
    bg: "#050F18",
    accent: "#00D9FF",
    soft: "#82F4FF",
    dark: "#123447"
  },
  {
    name: "Toxic Lime",
    bg: "#0C1108",
    accent: "#B5FF36",
    soft: "#D9FF91",
    dark: "#293D12"
  },
  {
    name: "Cherry Blossom",
    bg: "#190E19",
    accent: "#FF75B5",
    soft: "#FFC1DD",
    dark: "#48223A"
  },
  {
    name: "Violet Haze",
    bg: "#100B20",
    accent: "#A78BFA",
    soft: "#D4C4FF",
    dark: "#30204E"
  },
  {
    name: "Blood Moon",
    bg: "#16090D",
    accent: "#FF354F",
    soft: "#FF8A96",
    dark: "#4A1722"
  },
  {
    name: "Solar Gold",
    bg: "#151109",
    accent: "#F5B942",
    soft: "#FFE09A",
    dark: "#493619"
  },
  {
    name: "Mint Frost",
    bg: "#091713",
    accent: "#63E6BE",
    soft: "#B0FFE7",
    dark: "#204A3E"
  },
  {
    name: "Royal Blue",
    bg: "#090D22",
    accent: "#4263EB",
    soft: "#91A7FF",
    dark: "#1B2B62"
  },
  {
    name: "Peach Cream",
    bg: "#1B110F",
    accent: "#FF9B75",
    soft: "#FFD0B5",
    dark: "#573125"
  },
  {
    name: "Lavender Dream",
    bg: "#171020",
    accent: "#C4A1FF",
    soft: "#E7D4FF",
    dark: "#46315B"
  },
  {
    name: "Cyber Orange",
    bg: "#17100A",
    accent: "#FF861F",
    soft: "#FFC27A",
    dark: "#543015"
  },
  {
    name: "Teal Matrix",
    bg: "#061515",
    accent: "#00C9A7",
    soft: "#75F5DD",
    dark: "#16473F"
  },
  {
    name: "Electric Magenta",
    bg: "#17091A",
    accent: "#FF36D1",
    soft: "#FFA0EE",
    dark: "#501B4C"
  },
  {
    name: "Midnight Silver",
    bg: "#101116",
    accent: "#AEB7C7",
    soft: "#E9EDF5",
    dark: "#383D49"
  },
  {
    name: "Forest Aura",
    bg: "#0A140D",
    accent: "#79B85A",
    soft: "#C0E9A5",
    dark: "#263F23"
  },
  {
    name: "Aurora",
    bg: "#080D1B",
    accent: "#58E6D9",
    soft: "#B28AFF",
    dark: "#29305B"
  }
];

const DEFAULT_THEME = "Electric Magenta";
const STORAGE_KEY = "nova-calculator-theme";

// ---------- THEME UTILITIES ----------

function hexToRgb(hex) {
  const clean = hex.replace("#", "");

  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16)
  };
}

function lightenColor(hex, amount = 0.35) {
  const { r, g, b } = hexToRgb(hex);

  const lighten = value =>
    Math.round(value + (255 - value) * amount);

  return `#${[r, g, b]
    .map(value => lighten(value).toString(16).padStart(2, "0"))
    .join("")}`;
}

function darkenColor(hex, amount = 0.7) {
  const { r, g, b } = hexToRgb(hex);

  const darken = value => Math.round(value * (1 - amount));

  return `#${[r, g, b]
    .map(value => darken(value).toString(16).padStart(2, "0"))
    .join("")}`;
}

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
  } catch {
    showToast("Theme applied, but could not be saved");
  }
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return null;

    const theme = JSON.parse(saved);

    if (
      !theme ||
      typeof theme !== "object" ||
      typeof theme.name !== "string" ||
      typeof theme.bg !== "string" ||
      typeof theme.accent !== "string" ||
      typeof theme.soft !== "string" ||
      typeof theme.dark !== "string"
    ) {
      return null;
    }

    const colors = [theme.bg, theme.accent, theme.soft, theme.dark];

    if (!colors.every(color => /^#[0-9a-fA-F]{6}$/.test(color))) {
      return null;
    }

    return theme;
  } catch {
    return null;
  }
}

// ---------- APPLY THEME ----------

let activeTheme = null;

function applyTheme(theme, shouldSave = true) {
  const root = document.documentElement;

  const rgb = hexToRgb(theme.accent);

  root.style.setProperty("--bg", theme.bg);
  root.style.setProperty("--panel", lightenPanel(theme.bg));
  root.style.setProperty("--text", "#F8F4FA");
  root.style.setProperty("--muted", "#A89BAF");

  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--accent-soft", theme.soft);
  root.style.setProperty("--accent-dark", theme.dark);

  root.style.setProperty(
    "--accent-rgb",
    `${rgb.r}, ${rgb.g}, ${rgb.b}`
  );

  root.style.setProperty(
    "--shadow",
    `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.22)`
  );

  document.querySelector('meta[name="theme-color"]')
    .setAttribute("content", theme.bg);

  activeTheme = theme;

  currentThemeName.textContent = theme.name;

  colorPicker.value = theme.accent;
  hexInput.value = theme.accent.replace("#", "");
  colorPreview.style.background = theme.accent;

  hexError.textContent = "";

  renderPalettes();

  if (shouldSave) {
    saveTheme(theme);
  }
}

function lightenPanel(hex) {
  return lightenColor(hex, 0.075);
}

// ---------- RENDER PALETTES ----------

function renderPalettes() {
  paletteGrid.replaceChildren();

  palettes.forEach(theme => {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "palette-card";

    const isSelected =
      activeTheme && activeTheme.name === theme.name;

    if (isSelected) {
      card.classList.add("selected");
    }

    const swatches = document.createElement("div");
    swatches.className = "palette-swatches";

    [theme.bg, theme.accent, theme.soft, theme.dark].forEach(color => {
      const swatch = document.createElement("span");

      swatch.className = "palette-swatch";
      swatch.style.background = color;

      swatches.appendChild(swatch);
    });

    const bottom = document.createElement("div");
    bottom.className = "palette-card-bottom";

    const name = document.createElement("span");
    name.className = "palette-name";
    name.textContent = theme.name;

    const check = document.createElement("span");
    check.className = "palette-check";
    check.textContent = isSelected ? "✓" : "";

    bottom.append(name, check);
    card.append(swatches, bottom);

    card.addEventListener("click", () => {
      applyTheme(theme);
      showToast(`${theme.name} theme applied`);
    });

    paletteGrid.appendChild(card);
  });
}

// ---------- CUSTOM COLOR PICKER ----------

function isValidHex(value) {
  return /^[0-9a-fA-F]{6}$/.test(value);
}

function updateColorPreview(hex) {
  colorPreview.style.background = hex;
}

colorPicker.addEventListener("input", () => {
  const hex = colorPicker.value.toUpperCase();

  hexInput.value = hex.replace("#", "");
  updateColorPreview(hex);
  hexError.textContent = "";
});

hexInput.addEventListener("input", () => {
  let value = hexInput.value.replace(/[^0-9a-fA-F]/g, "");

  hexInput.value = value.toUpperCase();

  if (isValidHex(value)) {
    const hex = `#${value}`;

    colorPicker.value = hex;
    updateColorPreview(hex);
    hexError.textContent = "";
  } else {
    hexError.textContent = "Enter a valid 6-digit HEX colour.";
  }
});

function applyCustomColor() {
  const value = hexInput.value.trim();

  if (!isValidHex(value)) {
    hexError.textContent = "Please enter a valid HEX code.";
    return;
  }

  const hex = `#${value.toUpperCase()}`;

  const customTheme = {
    name: "Custom Colour",
    bg: "#100D15",
    accent: hex,
    soft: lightenColor(hex, 0.4),
    dark: darkenColor(hex, 0.7)
  };

  applyTheme(customTheme);
  showToast("Your custom colour is now active");
}

applyColorButton.addEventListener("click", applyCustomColor);

hexInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    applyCustomColor();
  }
});

// ---------- THEME RESET ----------

function resetTheme() {
  const defaultPalette = palettes.find(
    theme => theme.name === DEFAULT_THEME
  );

  applyTheme(defaultPalette);
  showToast("Electric Magenta restored");
}

resetThemeButton.addEventListener("click", resetTheme);

themeToggle.addEventListener("click", () => {
  studio.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

// ==========================================
// CALCULATOR FUNCTIONALITY
// ==========================================

let currentInput = "0";
let previousValue = null;
let operator = null;
let waitingForOperand = false;
let expressionText = "";
let history = [];
let justCalculated = false;

const symbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷"
};

// ---------- DISPLAY ----------

function formatNumber(number) {
  if (!Number.isFinite(number)) {
    return "Error";
  }

  return String(
    Number.parseFloat(number.toPrecision(12))
  );
}

function updateDisplay() {
  resultDisplay.textContent = currentInput;

  expressionDisplay.textContent =
    expressionText || "Ready for calculation";

  resultDisplay.classList.toggle(
    "error",
    currentInput === "Error"
  );

  document.querySelectorAll(".key.operator").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.operator === operator
    );
  });
}

// ---------- TOAST ----------

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

// ---------- NUMBER INPUT ----------

function inputNumber(number) {
  if (currentInput === "Error") {
    clearCalculator();
  }

  if (justCalculated && !operator) {
    currentInput = number;
    expressionText = "";
    justCalculated = false;

    updateDisplay();
    return;
  }

  if (waitingForOperand) {
    currentInput = number;
    waitingForOperand = false;
  } else {
    currentInput =
      currentInput === "0"
        ? number
        : currentInput + number;
  }

  updateDisplay();
}

// ---------- DECIMAL ----------

function inputDecimal() {
  if (currentInput === "Error") {
    clearCalculator();
  }

  if (justCalculated && !operator) {
    currentInput = "0.";
    expressionText = "";
    justCalculated = false;

    updateDisplay();
    return;
  }

  if (waitingForOperand) {
    currentInput = "0.";
    waitingForOperand = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }

  updateDisplay();
}

// ---------- ARITHMETIC ----------

function calculate(first, second, selectedOperator) {
  switch (selectedOperator) {
    case "+":
      return first + second;

    case "-":
      return first - second;

    case "*":
      return first * second;

    case "/":
      return second === 0 ? null : first / second;

    default:
      return second;
  }
}

// ---------- SELECT OPERATOR ----------

function selectOperator(nextOperator) {
  if (currentInput === "Error") return;

  const inputValue = Number(currentInput);

  if (operator && !waitingForOperand) {
    const calculatedValue = calculate(
      previousValue,
      inputValue,
      operator
    );

    if (
      calculatedValue === null ||
      !Number.isFinite(calculatedValue)
    ) {
      showError();
      return;
    }

    currentInput = formatNumber(calculatedValue);
    previousValue = calculatedValue;
  } else {
    previousValue = inputValue;
  }

  operator = nextOperator;
  waitingForOperand = true;
  justCalculated = false;

  expressionText =
    `${formatNumber(previousValue)} ${symbols[operator]}`;

  updateDisplay();
}

// ---------- EQUALS ----------

function performCalculation() {
  if (
    !operator ||
    previousValue === null ||
    currentInput === "Error"
  ) {
    return;
  }

  const first = previousValue;

  const second = waitingForOperand
    ? previousValue
    : Number(currentInput);

  const selectedOperator = operator;

  const finalResult = calculate(
    first,
    second,
    selectedOperator
  );

  if (
    finalResult === null ||
    !Number.isFinite(finalResult)
  ) {
    showError();
    return;
  }

  const formattedResult = formatNumber(finalResult);

  const fullExpression =
    `${formatNumber(first)} ${symbols[selectedOperator]} ${formatNumber(second)}`;

  expressionText = fullExpression;
  currentInput = formattedResult;

  addToHistory(fullExpression, formattedResult);

  previousValue = null;
  operator = null;
  waitingForOperand = true;
  justCalculated = true;

  updateDisplay();
}

// ---------- ERROR ----------

function showError() {
  currentInput = "Error";
  expressionText = "Cannot divide by zero";

  previousValue = null;
  operator = null;
  waitingForOperand = true;
  justCalculated = false;

  updateDisplay();
}

// ---------- CLEAR ----------

function clearCalculator() {
  currentInput = "0";
  previousValue = null;
  operator = null;

  waitingForOperand = false;
  expressionText = "";
  justCalculated = false;

  updateDisplay();
}

// ---------- DELETE ----------

function deleteNumber() {
  if (currentInput === "Error") {
    clearCalculator();
    return;
  }

  if (waitingForOperand || justCalculated) {
    currentInput = "0";
    waitingForOperand = false;
    justCalculated = false;
  } else {
    currentInput =
      currentInput.length > 1
        ? currentInput.slice(0, -1)
        : "0";

    if (currentInput === "-") {
      currentInput = "0";
    }
  }

  updateDisplay();
}

// ---------- PLUS / MINUS ----------

function toggleSign() {
  if (currentInput === "Error" || currentInput === "0") {
    return;
  }

  if (waitingForOperand) {
    waitingForOperand = false;
  }

  currentInput = currentInput.startsWith("-")
    ? currentInput.slice(1)
    : "-" + currentInput;

  justCalculated = false;

  updateDisplay();
}

// ---------- PERCENTAGE ----------

function percentage() {
  if (currentInput === "Error") return;

  currentInput = formatNumber(
    Number(currentInput) / 100
  );

  waitingForOperand = false;
  justCalculated = false;

  updateDisplay();
}

// ==========================================
// CALCULATION HISTORY
// ==========================================

function addToHistory(expression, answer) {
  history.unshift({
    expression,
    answer
  });

  if (history.length > 30) {
    history.pop();
  }

  renderHistory();
}

function renderHistory() {
  historyList.replaceChildren();

  historyCount.textContent =
    `${String(history.length).padStart(2, "0")} ITEMS`;

  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-history";

    const icon = document.createElement("span");
    icon.className = "history-icon";
    icon.textContent = "↺";

    const title = document.createElement("p");
    title.textContent = "No calculations yet";

    const description = document.createElement("span");
    description.textContent = "Your results will appear here.";

    empty.append(icon, title, description);
    historyList.appendChild(empty);

    return;
  }

  history.forEach(item => {
    const historyItem = document.createElement("div");

    historyItem.className = "history-item";
    historyItem.tabIndex = 0;
    historyItem.setAttribute("role", "button");
    historyItem.setAttribute(
      "aria-label",
      `Reuse result ${item.answer}`
    );

    const expression = document.createElement("div");
    expression.className = "history-expression";
    expression.textContent = item.expression;

    const answer = document.createElement("div");
    answer.className = "history-result";
    answer.textContent = `= ${item.answer}`;

    historyItem.append(expression, answer);

    historyItem.addEventListener("click", () => {
      reuseHistory(item.answer);
    });

    historyItem.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        reuseHistory(item.answer);
      }
    });

    historyList.appendChild(historyItem);
  });
}

function reuseHistory(answer) {
  currentInput = answer;

  previousValue = null;
  operator = null;
  waitingForOperand = false;

  expressionText = "Previous result selected";
  justCalculated = true;

  updateDisplay();
  showToast("Previous result loaded");
}

function clearHistory() {
  history = [];
  renderHistory();

  showToast("History cleared");
}

// ---------- COPY RESULT ----------

async function copyResult() {
  if (currentInput === "Error") {
    showToast("No result to copy");
    return;
  }

  try {
    await navigator.clipboard.writeText(currentInput);
    showToast("Result copied");
  } catch {
    showToast("Clipboard access unavailable");
  }
}

// ==========================================
// BUTTON EVENTS
// ==========================================

keypad.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) return;

  if (button.dataset.number !== undefined) {
    inputNumber(button.dataset.number);
    return;
  }

  if (button.dataset.operator) {
    selectOperator(button.dataset.operator);
    return;
  }

  switch (button.dataset.action) {
    case "clear":
      clearCalculator();
      break;

    case "delete":
      deleteNumber();
      break;

    case "decimal":
      inputDecimal();
      break;

    case "sign":
      toggleSign();
      break;

    case "percent":
      percentage();
      break;

    case "equals":
      performCalculation();
      break;
  }
});

clearHistoryButton.addEventListener("click", clearHistory);
copyButton.addEventListener("click", copyResult);

// ==========================================
// KEYBOARD SUPPORT
// ==========================================

document.addEventListener("keydown", event => {
  // Do not intercept typing in the HEX colour input.
  if (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement
  ) {
    return;
  }

  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    inputNumber(key);
    return;
  }

  if (["+", "-", "*", "/"].includes(key)) {
    selectOperator(key);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    performCalculation();
    return;
  }

  if (key === ".") {
    inputDecimal();
    return;
  }

  if (key === "Backspace") {
    deleteNumber();
    return;
  }

  if (key === "Escape") {
    clearCalculator();
    return;
  }

  if (key === "%") {
    percentage();
  }
});

// ==========================================
// INITIALIZE NOVA
// ==========================================

function initializeNova() {
  const savedTheme = getSavedTheme();

  const initialTheme =
    savedTheme ||
    palettes.find(theme => theme.name === DEFAULT_THEME);

  applyTheme(initialTheme, false);

  // Ensure the default theme is saved on first visit.
  if (!savedTheme) {
    saveTheme(initialTheme);
  }

  renderHistory();
  updateDisplay();
}

initializeNova();
