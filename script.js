
const currentOperandElement = document.getElementById("current-operand");
const previousOperandElement = document.getElementById("previous-operand");
const historyList = document.getElementById("history-list");
const clearHistoryButton = document.getElementById("clear-history");

let currentOperand = "0";
let previousOperand = "";
let operator = null;
let waitingForOperand = false;
let history = [];

function updateDisplay() {
  currentOperandElement.textContent = currentOperand;
  previousOperandElement.textContent = operator
    ? `${previousOperand} ${operator}`
    : "";
}

function inputNumber(number) {
  if (waitingForOperand) {
    currentOperand = number;
    waitingForOperand = false;
  } else {
    currentOperand =
      currentOperand === "0" ? number : currentOperand + number;
  }

  updateDisplay();
}

function inputDecimal() {
  if (waitingForOperand) {
    currentOperand = "0.";
    waitingForOperand = false;
  } else if (!currentOperand.includes(".")) {
    currentOperand += ".";
  }

  updateDisplay();
}

function clearCalculator() {
  currentOperand = "0";
  previousOperand = "";
  operator = null;
  waitingForOperand = false;
  updateDisplay();
}

function deleteNumber() {
  if (waitingForOperand) return;

  currentOperand =
    currentOperand.length > 1
      ? currentOperand.slice(0, -1)
      : "0";

  if (currentOperand === "-") currentOperand = "0";

  updateDisplay();
}

function changeSign() {
  if (currentOperand === "0") return;

  currentOperand = currentOperand.startsWith("-")
    ? currentOperand.slice(1)
    : "-" + currentOperand;

  updateDisplay();
}

function percentage() {
  currentOperand = formatNumber(Number(currentOperand) / 100);
  updateDisplay();
}

function selectOperator(nextOperator) {
  const inputValue = Number(currentOperand);

  if (operator && !waitingForOperand) {
    calculate();
  }

  previousOperand = currentOperand;
  operator = nextOperator;
  waitingForOperand = true;

  updateDisplay();
}

function calculate() {
  if (!operator || previousOperand === "") return;

  const firstValue = Number(previousOperand);
  const secondValue = Number(currentOperand);
  let result;

  switch (operator) {
    case "+":
      result = firstValue + secondValue;
      break;
    case "−":
      result = firstValue - secondValue;
      break;
    case "×":
      result = firstValue * secondValue;
      break;
    case "÷":
      if (secondValue === 0) {
        currentOperand = "Cannot divide by zero";
        previousOperand = "";
        operator = null;
        waitingForOperand = true;
        updateDisplay();
        return;
      }
      result = firstValue / secondValue;
      break;
    default:
      return;
  }

  const expression = `${previousOperand} ${operator} ${currentOperand}`;
  const formattedResult = formatNumber(result);

  addToHistory(expression, formattedResult);

  currentOperand = formattedResult;
  previousOperand = "";
  operator = null;
  waitingForOperand = true;

  updateDisplay();
}

function formatNumber(number) {
  if (!Number.isFinite(number)) return "Error";

  return Number(number.toPrecision(12)).toString();
}

function addToHistory(expression, result) {
  history.unshift({ expression, result });

  if (history.length > 10) {
    history.pop();
  }

  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.innerHTML =
      '<p class="empty-history">Your calculations will appear here.</p>';
    return;
  }

  history.forEach((item) => {
    const historyItem = document.createElement("div");
    historyItem.className = "history-item";

    const expressionElement = document.createElement("span");
    expressionElement.className = "history-expression";
    expressionElement.textContent = item.expression;

    const resultElement = document.createElement("span");
    resultElement.className = "history-result";
    resultElement.textContent = item.result;

    historyItem.append(expressionElement, resultElement);

    historyItem.addEventListener("click", () => {
      currentOperand = item.result;
      previousOperand = "";
      operator = null;
      waitingForOperand = true;
      updateDisplay();
    });

    historyList.appendChild(historyItem);
  });
}

function clearHistory() {
  history = [];
  renderHistory();
}

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => {
    inputNumber(button.dataset.number);
  });
});

document.querySelectorAll("[data-operator]").forEach((button) => {
  button.addEventListener("click", () => {
    selectOperator(button.dataset.operator);
  });
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;

    switch (action) {
      case "clear":
        clearCalculator();
        break;
      case "delete":
        deleteNumber();
        break;
      case "decimal":
        inputDecimal();
        break;
      case "percent":
        percentage();
        break;
      case "sign":
        changeSign();
        break;
      case "equals":
        calculate();
        break;
    }
  });
});

clearHistoryButton.addEventListener("click", clearHistory);

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) {
    inputNumber(event.key);
  } else if (event.key === ".") {
    inputDecimal();
  } else if (event.key === "+") {
    selectOperator("+");
  } else if (event.key === "-") {
    selectOperator("−");
  } else if (event.key === "*") {
    selectOperator("×");
  } else if (event.key === "/") {
    event.preventDefault();
    selectOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    calculate();
  } else if (event.key === "Backspace") {
    deleteNumber();
  } else if (event.key === "Escape") {
    clearCalculator();
  } else if (event.key === "%") {
    percentage();
  }
});

updateDisplay();
renderHistory();
