const OPERATOR_SYMBOLS = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷"
};

const state = {
  tokens: ["0"],
  justEvaluated: false,
  hasError: false,
  history: []
};

const dom = {
  expressionDisplay: document.getElementById("expressionDisplay"),
  mainDisplay: document.getElementById("mainDisplay"),
  livePreview: document.getElementById("livePreview"),
  keypad: document.querySelector(".keypad"),
  themeToggle: document.getElementById("themeToggle"),
  historyToggle: document.getElementById("historyToggle"),
  historyPanel: document.getElementById("historyPanel"),
  historyList: document.getElementById("historyList"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn")
};

function isOperator(token) {
  return token === "+" || token === "-" || token === "*" || token === "/";
}

function initTheme() {
  const saved = localStorage.getItem("calc-theme");
  if (saved === "light" || saved === "dark") {
    document.documentElement.setAttribute("data-theme", saved);
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("calc-theme", next);
}

function formatNumber(num) {
  if (!Number.isFinite(num)) return "Error";
  // Eliminate binary floating-point rounding artifacts like 0.1 + 0.2
  const cleaned = Number(num.toPrecision(12));
  if (Math.abs(cleaned) >= 1e12 || (cleaned !== 0 && Math.abs(cleaned) < 1e-7)) {
    return cleaned.toExponential(6).replace(/\.?0+e/, "e");
  }
  return String(cleaned);
}

function formatTokens(tokens) {
  return tokens
    .map((tok) => (isOperator(tok) ? ` ${OPERATOR_SYMBOLS[tok]} ` : tok))
    .join("");
}

/**
 * Safe arithmetic parser respecting standard operator precedence (*, / before +, -).
 */
function evaluateTokens(rawTokens) {
  const tokens = [...rawTokens];
  if (tokens.length === 0) return { ok: true, value: 0 };

  if (isOperator(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  if (tokens.length === 0) return { ok: true, value: 0 };

  const values = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (isOperator(tok)) {
      values.push(tok);
    } else {
      const parsed = Number(tok);
      if (Number.isNaN(parsed)) {
        return { ok: false, error: "Invalid input" };
      }
      values.push(parsed);
    }
  }

  // First pass: multiplication and division
  const reduced = [values[0]];
  for (let i = 1; i < values.length; i += 2) {
    const op = values[i];
    const rhs = values[i + 1];
    if (op === "*" || op === "/") {
      const lhs = reduced.pop();
      if (op === "/" && rhs === 0) {
        return { ok: false, error: "Cannot divide by 0" };
      }
      reduced.push(op === "*" ? lhs * rhs : lhs / rhs);
    } else {
      reduced.push(op, rhs);
    }
  }

  // Second pass: addition and subtraction
  let result = reduced[0];
  for (let i = 1; i < reduced.length; i += 2) {
    const op = reduced[i];
    const rhs = reduced[i + 1];
    result = op === "+" ? result + rhs : result - rhs;
  }

  if (!Number.isFinite(result)) {
    return { ok: false, error: "Result out of range" };
  }

  return { ok: true, value: result };
}

function renderDisplay() {
  const exprText = formatTokens(state.tokens);
  const lastToken = state.tokens[state.tokens.length - 1];

  dom.mainDisplay.classList.remove("is-error", "is-compact");

  if (state.hasError) {
    dom.mainDisplay.classList.add("is-error");
    dom.livePreview.innerHTML = "&nbsp;";
    return;
  }

  // Show active operand or full expression neatly
  const mainText = state.tokens.length === 1 ? state.tokens[0] : exprText;
  dom.mainDisplay.textContent = mainText;
  if (mainText.length > 12) {
    dom.mainDisplay.classList.add("is-compact");
  }

  // Real-time preview whenever there is at least one operator and a right operand
  const hasCompleteOperation =
    state.tokens.length >= 3 && !isOperator(lastToken);

  if (hasCompleteOperation) {
    const res = evaluateTokens(state.tokens);
    if (res.ok) {
      dom.livePreview.textContent = `= ${formatNumber(res.value)}`;
    } else {
      dom.livePreview.textContent = res.error;
    }
  } else {
    dom.livePreview.innerHTML = "&nbsp;";
  }

  dom.mainDisplay.scrollLeft = dom.mainDisplay.scrollWidth;
  dom.expressionDisplay.scrollLeft = dom.expressionDisplay.scrollWidth;
}

function resetErrorIfNeeded() {
  if (state.hasError) {
    state.tokens = ["0"];
    state.hasError = false;
    state.justEvaluated = false;
    dom.expressionDisplay.innerHTML = "&nbsp;";
  }
}

function handleDigit(digit) {
  resetErrorIfNeeded();

  if (state.justEvaluated) {
    state.tokens = [digit];
    state.justEvaluated = false;
    dom.expressionDisplay.innerHTML = "&nbsp;";
    renderDisplay();
    return;
  }

  const lastIdx = state.tokens.length - 1;
  const last = state.tokens[lastIdx];

  if (isOperator(last)) {
    state.tokens.push(digit);
  } else if (last === "0") {
    state.tokens[lastIdx] = digit;
  } else if (last === "-0") {
    state.tokens[lastIdx] = `-${digit}`;
  } else if (last.length < 16) {
    state.tokens[lastIdx] = last + digit;
  }

  renderDisplay();
}

function handleDecimal() {
  resetErrorIfNeeded();

  if (state.justEvaluated) {
    state.tokens = ["0."];
    state.justEvaluated = false;
    dom.expressionDisplay.innerHTML = "&nbsp;";
    renderDisplay();
    return;
  }

  const lastIdx = state.tokens.length - 1;
  const last = state.tokens[lastIdx];

  if (isOperator(last)) {
    state.tokens.push("0.");
  } else if (!last.includes(".")) {
    state.tokens[lastIdx] = `${last}.`;
  }

  renderDisplay();
}

function handleOperator(op) {
  if (state.hasError) {
    resetErrorIfNeeded();
  }

  state.justEvaluated = false;
  const lastIdx = state.tokens.length - 1;
  const last = state.tokens[lastIdx];

  if (isOperator(last)) {
    state.tokens[lastIdx] = op;
  } else {
    // Strip trailing decimal point before appending operator
    if (last.endsWith(".")) {
      state.tokens[lastIdx] = last.slice(0, -1) || "0";
    }
    state.tokens.push(op);
  }

  renderDisplay();
}

function handlePercent() {
  resetErrorIfNeeded();
  const lastIdx = state.tokens.length - 1;
  const last = state.tokens[lastIdx];
  if (isOperator(last)) return;

  const num = Number(last);
  if (Number.isNaN(num)) return;

  // If preceded by + or -, compute percentage relative to the prior subtotal (standard calculator behavior)
  if (
    state.tokens.length >= 3 &&
    (state.tokens[lastIdx - 1] === "+" || state.tokens[lastIdx - 1] === "-")
  ) {
    const baseEval = evaluateTokens(state.tokens.slice(0, lastIdx - 1));
    if (baseEval.ok) {
      state.tokens[lastIdx] = formatNumber((baseEval.value * num) / 100);
      state.justEvaluated = false;
      renderDisplay();
      return;
    }
  }

  state.tokens[lastIdx] = formatNumber(num / 100);
  state.justEvaluated = false;
  renderDisplay();
}

function handleToggleSign() {
  resetErrorIfNeeded();
  const lastIdx = state.tokens.length - 1;
  const last = state.tokens[lastIdx];
  if (isOperator(last) || last === "0") return;

  if (last.startsWith("-")) {
    state.tokens[lastIdx] = last.slice(1);
  } else {
    state.tokens[lastIdx] = `-${last}`;
  }
  state.justEvaluated = false;
  renderDisplay();
}

function handleDelete() {
  if (state.hasError) {
    handleClear();
    return;
  }

  if (state.justEvaluated) {
    state.justEvaluated = false;
  }

  const lastIdx = state.tokens.length - 1;
  const last = state.tokens[lastIdx];

  if (isOperator(last)) {
    state.tokens.pop();
  } else if (last.length > 1 && !(last.length === 2 && last.startsWith("-"))) {
    state.tokens[lastIdx] = last.slice(0, -1);
  } else if (state.tokens.length > 1) {
    state.tokens.pop();
  } else {
    state.tokens[0] = "0";
  }

  renderDisplay();
}

function handleClear() {
  state.tokens = ["0"];
  state.justEvaluated = false;
  state.hasError = false;
  dom.expressionDisplay.innerHTML = "&nbsp;";
  renderDisplay();
}

function handleEquals() {
  if (state.hasError) return;

  const exprTokens = [...state.tokens];
  if (isOperator(exprTokens[exprTokens.length - 1])) {
    exprTokens.pop();
  }

  const res = evaluateTokens(exprTokens);
  if (!res.ok) {
    dom.expressionDisplay.textContent = formatTokens(exprTokens);
    dom.mainDisplay.textContent = res.error;
    state.hasError = true;
    state.justEvaluated = false;
    renderDisplay();
    return;
  }

  const formattedExpr = formatTokens(exprTokens);
  const formattedResult = formatNumber(res.value);

  if (exprTokens.length >= 3) {
    addHistoryEntry(formattedExpr, formattedResult);
  }

  dom.expressionDisplay.textContent = `${formattedExpr} =`;
  state.tokens = [formattedResult];
  state.justEvaluated = true;
  renderDisplay();
}

function addHistoryEntry(expression, result) {
  state.history.unshift({ expression, result });
  if (state.history.length > 15) {
    state.history.pop();
  }
  renderHistory();
}

function renderHistory() {
  dom.historyList.innerHTML = "";
  if (state.history.length === 0) {
    dom.historyList.innerHTML = `<li class="history-empty">No calculations yet</li>`;
    return;
  }

  state.history.forEach((entry) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "history-item";
    btn.innerHTML = `
      <span class="history-expr">${entry.expression} =</span>
      <span class="history-res">${entry.result}</span>
    `;
    btn.addEventListener("click", () => {
      state.tokens = [entry.result];
      state.hasError = false;
      state.justEvaluated = true;
      dom.expressionDisplay.textContent = `${entry.expression} =`;
      renderDisplay();
    });
    li.appendChild(btn);
    dom.historyList.appendChild(li);
  });
}

function toggleHistory() {
  const isOpen = dom.historyPanel.classList.toggle("is-open");
  dom.historyToggle.setAttribute("aria-expanded", String(isOpen));
  dom.historyPanel.setAttribute("aria-hidden", String(!isOpen));
}

function flashButtonForKey(key) {
  let normalized = key;
  if (key === "=") normalized = "Enter";
  else if (key === "Delete" || key.toLowerCase() === "c") normalized = "Escape";
  const selector = `[data-key="${CSS.escape(normalized)}"]`;
  const btn = dom.keypad.querySelector(selector);
  if (!btn) return;
  btn.classList.add("is-pressed");
  window.setTimeout(() => btn.classList.remove("is-pressed"), 120);
}

function handleAction(action, value) {
  switch (action) {
    case "digit":
      handleDigit(value);
      break;
    case "decimal":
      handleDecimal();
      break;
    case "operator":
      handleOperator(value);
      break;
    case "percent":
      handlePercent();
      break;
    case "toggle-sign":
      handleToggleSign();
      break;
    case "delete":
      handleDelete();
      break;
    case "clear":
      handleClear();
      break;
    case "equals":
      handleEquals();
      break;
  }
}

function bindEvents() {
  dom.themeToggle.addEventListener("click", toggleTheme);
  dom.historyToggle.addEventListener("click", toggleHistory);
  dom.clearHistoryBtn.addEventListener("click", () => {
    state.history = [];
    renderHistory();
  });

  dom.keypad.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    handleAction(btn.dataset.action, btn.dataset.value);
  });

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const { key } = event;
    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      flashButtonForKey(key);
      handleDigit(key);
    } else if (key === ".") {
      event.preventDefault();
      flashButtonForKey(key);
      handleDecimal();
    } else if (isOperator(key)) {
      event.preventDefault();
      flashButtonForKey(key);
      handleOperator(key);
    } else if (key === "%") {
      event.preventDefault();
      flashButtonForKey(key);
      handlePercent();
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      flashButtonForKey(key);
      handleEquals();
    } else if (key === "Backspace") {
      event.preventDefault();
      flashButtonForKey(key);
      handleDelete();
    } else if (key === "Escape" || key === "Delete" || key.toLowerCase() === "c") {
      event.preventDefault();
      flashButtonForKey(key);
      handleClear();
    } else if (key.toLowerCase() === "h") {
      event.preventDefault();
      toggleHistory();
    }
  });
}

function init() {
  initTheme();
  renderDisplay();
  renderHistory();
  bindEvents();
}

init();
