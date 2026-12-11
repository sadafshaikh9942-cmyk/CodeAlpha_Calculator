
const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");
const keypad = document.getElementById("keypad");
const historyList = document.getElementById("historyList");
const historyCount = document.getElementById("historyCount");
const clearHistoryButton = document.getElementById("clearHistory");
const copyButton = document.getElementById("copyButton");
const toast = document.getElementById("toast");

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

function formatNumber(number) {
  if (!Number.isFinite(number)) {
    return "Error";
  }

  const rounded = Number.parseFloat(number.toPrecision(12));
  return String(rounded);
}

function updateDisplay() {
  resultDisplay.textContent = currentInput;
  expressionDisplay.textContent = expressionText || "Ready for calculation";

  resultDisplay.classList.toggle("error", currentInput === "Error");

  document.querySelectorAll(".key.operator").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.operator === operator
    );
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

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
    currentInput = currentInput === "0"
      ? number
      : currentInput + number;
  }

  updateDisplay();
}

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

function calculate(first, second, selectedOperator) {
  switch (selectedOperator) {
    case "+":
      return first + second;

    case "-":
      return first - second;

    case "*":
      return first * second;

    case "/":
      if (second === 0) {
        return null;
      }
      return first / second;

    default:
      return second;
  }
}

function selectOperator(nextOperator) {
  if (currentInput === "Error") return;

  const inputValue = Number(currentInput);

  if (operator && !waitingForOperand) {
    const calculatedValue = calculate(
      previousValue,
      inputValue,
      operator
    );

    if (calculatedValue === null || !Number.isFinite(calculatedValue)) {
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

  expressionText = `${formatNumber(previousValue)} ${symbols[operator]}`;
  updateDisplay();
}

function performCalculation() {
  if (!operator || previousValue === null || currentInput === "Error") {
    return;
  }

  const first = previousValue;
  const second = waitingForOperand ? previousValue : Number(currentInput);
  const selectedOperator = operator;

  const finalResult = calculate(first, second, selectedOperator);

  if (finalResult === null || !Number.isFinite(finalResult)) {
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

function showError() {
  currentInput = "Error";
  expressionText = "Cannot divide by zero";
  previousValue = null;
  operator = null;
  waitingForOperand = true;
  justCalculated = false;
  updateDisplay();
}

function clearCalculator() {
  currentInput = "0";
  previousValue = null;
  operator = null;
  waitingForOperand = false;
  expressionText = "";
  justCalculated = false;

  updateDisplay();
}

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
    currentInput = currentInput.length > 1
      ? currentInput.slice(0, -1)
      : "0";

    if (currentInput === "-") {
      currentInput = "0";
    }
  }

  updateDisplay();
}

function toggleSign() {
  if (currentInput === "Error" || currentInput === "0") return;

  if (waitingForOperand) {
    waitingForOperand = false;
  }

  currentInput = currentInput.startsWith("-")
    ? currentInput.slice(1)
    : "-" + currentInput;

  justCalculated = false;
  updateDisplay();
}

function percentage() {
  if (currentInput === "Error") return;

  currentInput = formatNumber(Number(currentInput) / 100);
  waitingForOperand = false;
  justCalculated = false;

  updateDisplay();
}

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
    historyItem.setAttribute("aria-label", `Reuse result ${item.answer}`);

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

document.addEventListener("keydown", event => {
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

renderHistory();
updateDisplay();
