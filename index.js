const display = document.getElementById("display");
const history = document.getElementById("history");
const keys = document.querySelector(".keys");

const state = {
	current: "0",
	previous: "",
	operator: null,
	resetCurrent: false,
};

function updateDisplay() {
	display.textContent = state.current;
	if (state.operator && state.previous) {
		history.textContent = `${state.previous} ${state.operator}`;
	} else {
		history.textContent = "";
	}
}

function formatResult(value) {
	if (!Number.isFinite(value)) {
		return "Error";
	}

	const rounded = Number(value.toFixed(10));
	return String(rounded);
}

function calculate(first, operator, second) {
	const a = Number(first);
	const b = Number(second);

	switch (operator) {
		case "+":
			return a + b;
		case "-":
			return a - b;
		case "*":
			return a * b;
		case "/":
			return b === 0 ? Number.NaN : a / b;
		case "%":
			return b === 0 ? Number.NaN : a % b;
		default:
			return b;
	}
}

function appendNumber(number) {
	if (state.current === "Error") {
		clearAll();
	}

	if (state.resetCurrent) {
		state.current = number;
		state.resetCurrent = false;
		updateDisplay();
		return;
	}

	state.current = state.current === "0" ? number : state.current + number;
	updateDisplay();
}

function appendDecimal() {
	if (state.current === "Error") {
		clearAll();
	}

	if (state.resetCurrent) {
		state.current = "0.";
		state.resetCurrent = false;
		updateDisplay();
		return;
	}

	if (!state.current.includes(".")) {
		state.current += ".";
		updateDisplay();
	}
}

function handleOperator(nextOperator) {
	if (state.current === "Error") {
		clearAll();
		return;
	}

	if (state.operator && !state.resetCurrent) {
		state.previous = formatResult(calculate(state.previous, state.operator, state.current));
		state.current = state.previous;
	} else {
		state.previous = state.current;
	}

	state.operator = nextOperator;
	state.resetCurrent = true;
	updateDisplay();
}

function computeResult() {
	if (!state.operator || state.previous === "") {
		return;
	}

	const result = calculate(state.previous, state.operator, state.current);
	state.current = formatResult(result);
	state.previous = "";
	state.operator = null;
	state.resetCurrent = true;
	updateDisplay();
}

function deleteLast() {
	if (state.resetCurrent || state.current === "Error") {
		state.current = "0";
		state.resetCurrent = false;
		updateDisplay();
		return;
	}

	state.current = state.current.length > 1 ? state.current.slice(0, -1) : "0";
	updateDisplay();
}

function clearAll() {
	state.current = "0";
	state.previous = "";
	state.operator = null;
	state.resetCurrent = false;
	updateDisplay();
}

keys.addEventListener("click", (event) => {
	const button = event.target.closest("button");
	if (!button) {
		return;
	}

	const { action, value } = button.dataset;

	switch (action) {
		case "number":
			appendNumber(value);
			break;
		case "decimal":
			appendDecimal();
			break;
		case "operator":
			handleOperator(value);
			break;
		case "equals":
			computeResult();
			break;
		case "delete":
			deleteLast();
			break;
		case "clear":
			clearAll();
			break;
	}
});

document.addEventListener("keydown", (event) => {
	if (/^[0-9]$/.test(event.key)) {
		appendNumber(event.key);
		return;
	}

	if (event.key === ".") {
		appendDecimal();
		return;
	}

	if (["+", "-", "*", "/", "%"].includes(event.key)) {
		handleOperator(event.key);
		return;
	}

	if (event.key === "Enter" || event.key === "=") {
		event.preventDefault();
		computeResult();
		return;
	}

	if (event.key === "Backspace") {
		deleteLast();
		return;
	}

	if (event.key === "Escape") {
		clearAll();
	}
});

updateDisplay();
