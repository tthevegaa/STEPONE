const loginScreen = document.getElementById("loginScreen");
const dashboardScreen = document.getElementById("dashboardScreen");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const logoutButton = document.getElementById("logoutButton");

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

const pageTitle = document.getElementById("pageTitle");
const employeeName = document.getElementById("employeeName");
const employeePosition = document.getElementById("employeePosition");
const employeeAvatar = document.getElementById("employeeAvatar");

const navItems = document.querySelectorAll(".nav-item");
const sections = document.querySelectorAll(".content-section");

const confirmationModal = document.getElementById("confirmationModal");
const confirmationTitle = document.getElementById("confirmationTitle");
const confirmationText = document.getElementById("confirmationText");
const confirmationDetails = document.getElementById("confirmationDetails");
const cancelConfirmation = document.getElementById("cancelConfirmation");
const acceptConfirmation = document.getElementById("acceptConfirmation");

const toast = document.getElementById("toast");

let currentEmployee = null;
let pendingConfirmationResolver = null;

const sectionTitles = {
    home: "Dashboard",
    register: "Register Client",
    search: "Search Client",
    account: "View Account",
    deposit: "Deposit",
    withdraw: "Withdraw",
    transfer: "Transfer",
    history: "History"
};

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let data = {};

    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        throw new Error(data.error || "REQUEST COULD NOT BE COMPLETED");
    }

    return data;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.remove("hidden");

    setTimeout(() => {
        toast.classList.add("hidden");
    }, 2500);
}

function formatMoney(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "$0.00";
    }

    return number.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function parseMoney(value) {
    const number = Number(String(value).replaceAll(",", "").trim());

    return Number.isFinite(number)
        ? number
        : NaN;
}

function formatMoneyInputValue(value) {
    let clean = String(value)
        .replace(/[^\d.]/g, "")
        .replace(/(\..*)\./g, "$1");

    const parts = clean.split(".");

    let whole = parts[0] || "";
    let decimals = parts[1] ?? null;

    whole = whole.replace(/^0+(?=\d)/, "");

    if (whole) {
        whole = Number(whole).toLocaleString("en-US");
    }

    if (decimals !== null) {
        decimals = decimals.slice(0, 2);

        return `${whole}.${decimals}`;
    }

    return whole;
}

function attachMoneyFormatting(input) {
    input.addEventListener("input", () => {
        input.value = formatMoneyInputValue(input.value);
    });

    input.addEventListener("blur", () => {
        if (!input.value.trim()) {
            return;
        }

        const amount = parseMoney(input.value);

        if (Number.isFinite(amount)) {
            input.value = amount.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    });
}

function doneButton(resultId) {
    return `
        <div class="result-actions">
            <button
                class="secondary-button done-button"
                type="button"
                data-done-result="${resultId}"
            >
                Done
            </button>
        </div>
    `;
}

function attachDoneButton(container) {
    const button = container.querySelector("[data-done-result]");

    if (!button) {
        return;
    }

    button.addEventListener("click", () => {
        const resultContainer =
            document.getElementById(button.dataset.doneResult);

        if (resultContainer) {
            resultContainer.innerHTML = "";
        }
    });
}

function errorResult(message, resultId) {
    return `
        <div class="result-card error-card">
            <p class="eyebrow">
                OPERATION NOT COMPLETED
            </p>

            <h3>
                ${escapeHtml(message)}
            </h3>

            ${doneButton(resultId)}
        </div>
    `;
}

function showConfirmation({
    title = "Carry out operation?",
    text = "Review the information before continuing.",
    details = [],
    confirmLabel = "Confirm"
}) {
    confirmationTitle.textContent = title;
    confirmationText.textContent = text;
    acceptConfirmation.textContent = confirmLabel;

    confirmationDetails.innerHTML =
        details
            .map(detail => `
                <div class="confirmation-detail">
                    <span>
                        ${escapeHtml(detail.label)}
                    </span>

                    <strong>
                        ${escapeHtml(detail.value)}
                    </strong>
                </div>
            `)
            .join("");

    confirmationModal.classList.remove("hidden");

    return new Promise(resolve => {
        pendingConfirmationResolver = resolve;
    });
}

function closeConfirmation(value) {
    confirmationModal.classList.add("hidden");

    if (pendingConfirmationResolver) {
        pendingConfirmationResolver(value);

        pendingConfirmationResolver = null;
    }
}

cancelConfirmation.addEventListener(
    "click",
    () => closeConfirmation(false)
);

acceptConfirmation.addEventListener(
    "click",
    () => closeConfirmation(true)
);

confirmationModal.addEventListener(
    "click",
    event => {
        if (event.target === confirmationModal) {
            closeConfirmation(false);
        }
    }
);

const eyeOpenIcon = `
    <span
        class="eye-icon"
        aria-hidden="true"
    >
        <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            <path
                d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"
            ></path>

            <circle
                cx="12"
                cy="12"
                r="3"
            ></circle>
        </svg>
    </span>
`;

const eyeClosedIcon = `
    <span
        class="eye-icon"
        aria-hidden="true"
    >
        <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            <path
                d="M3 3l18 18"
            ></path>

            <path
                d="M10.6 10.7a2 2 0 0 0 2.7 2.7"
            ></path>

            <path
                d="M9.9 4.2A10.8 10.8 0 0 1 12 4c6.5 0 10 8 10 8a17.2 17.2 0 0 1-2.3 3.2"
            ></path>

            <path
                d="M6.2 6.2C3.5 8 2 12 2 12s3.5 8 10 8a10.8 10.8 0 0 0 4.1-.8"
            ></path>
        </svg>
    </span>
`;

togglePassword.innerHTML = eyeOpenIcon;

togglePassword.addEventListener(
    "click",
    () => {
        const isVisible =
            passwordInput.type === "text";

        passwordInput.type =
            isVisible
                ? "password"
                : "text";

        togglePassword.innerHTML =
            isVisible
                ? eyeOpenIcon
                : eyeClosedIcon;

        togglePassword.setAttribute(
            "aria-label",
            isVisible
                ? "Show password"
                : "Hide password"
        );

        togglePassword.setAttribute(
            "title",
            isVisible
                ? "Show password"
                : "Hide password"
        );
    }
);

function showSection(sectionName) {
    sections.forEach(section => {
        section.classList.toggle(
            "hidden",
            section.id !== `${sectionName}Section`
        );
    });

    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.section === sectionName
        );
    });

    pageTitle.textContent =
        sectionTitles[sectionName] || "Dashboard";

    renderSection(sectionName);
}

navItems.forEach(item => {
    item.addEventListener(
        "click",
        () => {
            showSection(item.dataset.section);
        }
    );
});

loginForm.addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        const username =
            document
                .getElementById("username")
                .value
                .trim();

        const password =
            passwordInput.value;

        loginMessage.textContent =
            "Signing in...";

        try {
            const data =
                await apiRequest(
                    "/api/auth/login",
                    {
                        method: "POST",
                        body: JSON.stringify({
                            username,
                            password
                        })
                    }
                );

            currentEmployee =
                data.employee;

            const fullName =
                `${currentEmployee.firstName} ${currentEmployee.lastName}`
                    .trim();

            employeeName.textContent =
                fullName || "STEPONE Employee";

            employeePosition.textContent =
                currentEmployee.position || "Employee";

            const initials =
                `${currentEmployee.firstName?.[0] || ""}${currentEmployee.lastName?.[0] || ""}`
                    .toUpperCase();

            employeeAvatar.textContent =
                initials || "SE";

            loginMessage.textContent = "";

            loginScreen.classList.add("hidden");

            dashboardScreen.classList.remove("hidden");

            showSection("home");
        } catch (error) {
            loginMessage.textContent =
                error.message;
        }
    }
);

logoutButton.addEventListener(
    "click",
    async () => {
        const details = [];

        if (currentEmployee) {
            details.push({
                label: "Employee",
                value: `${currentEmployee.firstName} ${currentEmployee.lastName}`
            });
        }

        const confirmed =
            await showConfirmation({
                title: "Are you sure you want to log out?",
                text: "Your current STEPONE employee session will be closed.",
                details,
                confirmLabel: "Log out"
            });

        if (!confirmed) {
            return;
        }

        currentEmployee = null;

        dashboardScreen.classList.add("hidden");

        loginScreen.classList.remove("hidden");

        loginForm.reset();

        passwordInput.type = "password";

        togglePassword.innerHTML =
            eyeOpenIcon;

        loginMessage.textContent = "";

        showToast(
            "Session closed"
        );
    }
);

function renderSection(sectionName) {
    switch (sectionName) {
        case "register":
            renderRegister();
            break;

        case "search":
            renderSearch();
            break;

        case "account":
            renderAccount();
            break;

        case "deposit":
            renderDeposit();
            break;

        case "withdraw":
            renderWithdraw();
            break;

        case "transfer":
            renderTransfer();
            break;

        case "history":
            renderHistory();
            break;
    }
}

function renderRegister() {
    const container =
        document.getElementById(
            "registerContent"
        );

    container.innerHTML = `
        <form
            id="registerForm"
            class="operation-form"
        >
            <div class="form-grid">

                <div class="input-group">
                    <label for="registerUsername">
                        Username
                    </label>

                    <input
                        id="registerUsername"
                        type="text"
                        placeholder="Enter username"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="registerFirstName">
                        First name
                    </label>

                    <input
                        id="registerFirstName"
                        type="text"
                        placeholder="Enter first name"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="registerLastName">
                        Last name
                    </label>

                    <input
                        id="registerLastName"
                        type="text"
                        placeholder="Enter last name"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="registerPhone">
                        Phone
                    </label>

                    <input
                        id="registerPhone"
                        type="text"
                        placeholder="Enter phone number"
                        required
                    >
                </div>

                <div class="input-group full-width">
                    <label for="registerEmail">
                        Email
                    </label>

                    <input
                        id="registerEmail"
                        type="email"
                        placeholder="Enter email address"
                        required
                    >
                </div>

            </div>

            <button
                class="primary-button operation-button"
                type="submit"
            >
                Register client
            </button>
        </form>

        <div id="registerResult"></div>
    `;

    document
        .getElementById("registerForm")
        .addEventListener(
            "submit",
            async event => {
                event.preventDefault();

                const clientData = {
                    username:
                        document
                            .getElementById("registerUsername")
                            .value
                            .trim(),

                    firstName:
                        document
                            .getElementById("registerFirstName")
                            .value
                            .trim(),

                    lastName:
                        document
                            .getElementById("registerLastName")
                            .value
                            .trim(),

                    phone:
                        document
                            .getElementById("registerPhone")
                            .value
                            .trim(),

                    email:
                        document
                            .getElementById("registerEmail")
                            .value
                            .trim()
                };

                const confirmed =
                    await showConfirmation({
                        title: "Register this client?",

                        text:
                            "Review the information before creating the client profile and bank account.",

                        details: [
                            {
                                label: "Name",
                                value:
                                    `${clientData.firstName} ${clientData.lastName}`
                            },

                            {
                                label: "Username",
                                value:
                                    clientData.username
                            },

                            {
                                label: "Phone",
                                value:
                                    clientData.phone
                            },

                            {
                                label: "Email",
                                value:
                                    clientData.email
                            }
                        ],

                        confirmLabel:
                            "Register client"
                    });

                if (!confirmed) {
                    event.target.reset();
                    return;
                }

                const resultContainer =
                    document.getElementById(
                        "registerResult"
                    );

                try {
                    const result =
                        await apiRequest(
                            "/api/clients",
                            {
                                method: "POST",

                                body:
                                    JSON.stringify(
                                        clientData
                                    )
                            }
                        );

                    resultContainer.innerHTML = `
                        <div class="result-card success-card">

                            <p class="eyebrow">
                                CLIENT CREATED
                            </p>

                            <h3>
                                ${escapeHtml(clientData.firstName)}
                                ${escapeHtml(clientData.lastName)}
                            </h3>

                            <div class="credential-grid">

                                <div>
                                    <span>
                                        Client ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.clientId)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Account ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.accountId)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Account Number
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.accountNumber)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Username
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.username)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Temporary Password
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.temporaryPassword)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Passkey
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.passkey)}
                                    </strong>
                                </div>

                            </div>

                            ${doneButton("registerResult")}

                        </div>
                    `;

                    attachDoneButton(
                        container
                    );

                    event.target.reset();
                } catch (error) {
                    resultContainer.innerHTML =
                        errorResult(
                            error.message,
                            "registerResult"
                        );

                    attachDoneButton(
                        container
                    );
                }
            }
        );
}

function renderSearch() {
    const container =
        document.getElementById(
            "searchContent"
        );

    container.innerHTML = `
        <form
            id="searchForm"
            class="operation-form"
        >
            <div class="input-group">

                <label for="searchClientId">
                    Client ID
                </label>

                <input
                    id="searchClientId"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Enter client ID"
                    required
                >

            </div>

            <button
                class="primary-button operation-button"
                type="submit"
            >
                Search client
            </button>
        </form>

        <div id="searchResult"></div>
    `;

    document
        .getElementById("searchForm")
        .addEventListener(
            "submit",
            async event => {
                event.preventDefault();

                const clientId =
                    document
                        .getElementById("searchClientId")
                        .value;

                const resultContainer =
                    document.getElementById(
                        "searchResult"
                    );

                try {
                    const client =
                        await apiRequest(
                            `/api/clients/${encodeURIComponent(clientId)}`
                        );

                    resultContainer.innerHTML = `
                        <div class="result-card success-card">

                            <p class="eyebrow">
                                CLIENT FOUND
                            </p>

                            <h3>
                                ${escapeHtml(client.firstName)}
                                ${escapeHtml(client.lastName)}
                            </h3>

                            <div class="credential-grid">

                                <div>
                                    <span>
                                        Client ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(client.id)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Username
                                    </span>

                                    <strong>
                                        ${escapeHtml(client.username)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Phone
                                    </span>

                                    <strong>
                                        ${escapeHtml(client.phone)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Email
                                    </span>

                                    <strong>
                                        ${escapeHtml(client.email)}
                                    </strong>
                                </div>

                            </div>

                            ${doneButton("searchResult")}

                        </div>
                    `;

                    attachDoneButton(
                        container
                    );
                } catch (error) {
                    resultContainer.innerHTML =
                        errorResult(
                            error.message,
                            "searchResult"
                        );

                    attachDoneButton(
                        container
                    );
                }
            }
        );
}

function renderAccount() {
    const container =
        document.getElementById(
            "accountContent"
        );

    container.innerHTML = `
        <form
            id="accountForm"
            class="operation-form"
        >
            <div class="input-group">

                <label for="viewAccountNumber">
                    Account Number
                </label>

                <input
                    id="viewAccountNumber"
                    type="text"
                    placeholder="Enter account number"
                    required
                >

            </div>

            <button
                class="primary-button operation-button"
                type="submit"
            >
                View account
            </button>
        </form>

        <div id="accountResult"></div>
    `;

    document
        .getElementById("accountForm")
        .addEventListener(
            "submit",
            async event => {
                event.preventDefault();

                const accountNumber =
                    document
                        .getElementById("viewAccountNumber")
                        .value
                        .trim();

                const resultContainer =
                    document.getElementById(
                        "accountResult"
                    );

                try {
                    const account =
                        await apiRequest(
                            `/api/accounts/${encodeURIComponent(accountNumber)}`
                        );

                    resultContainer.innerHTML = `
                        <div class="result-card success-card">

                            <p class="eyebrow">
                                ACCOUNT FOUND
                            </p>

                            <h3>
                                ${escapeHtml(account.accountNumber ?? accountNumber)}
                            </h3>

                            <div class="credential-grid">

                                <div>
                                    <span>
                                        Account ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(account.id ?? account.accountId ?? "")}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Client ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(account.clientId ?? "")}
                                    </strong>
                                </div>

                                <div class="full-width">
                                    <span>
                                        Balance
                                    </span>

                                    <strong>
                                        ${formatMoney(account.balance)}
                                    </strong>
                                </div>

                            </div>

                            ${doneButton("accountResult")}

                        </div>
                    `;

                    attachDoneButton(
                        container
                    );
                } catch (error) {
                    resultContainer.innerHTML =
                        errorResult(
                            error.message,
                            "accountResult"
                        );

                    attachDoneButton(
                        container
                    );
                }
            }
        );
}

function renderDeposit() {
    const container =
        document.getElementById(
            "depositContent"
        );

    container.innerHTML = `
        <form
            id="depositForm"
            class="operation-form"
        >
            <div class="form-grid">

                <div class="input-group">
                    <label for="depositAccountNumber">
                        Account Number
                    </label>

                    <input
                        id="depositAccountNumber"
                        type="text"
                        placeholder="Enter account number"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="depositAmount">
                        Amount
                    </label>

                    <input
                        id="depositAmount"
                        type="text"
                        inputmode="decimal"
                        placeholder="0.00"
                        required
                    >
                </div>

            </div>

            <button
                class="primary-button operation-button"
                type="submit"
            >
                Complete deposit
            </button>
        </form>

        <div id="depositResult"></div>
    `;

    const amountInput =
        document.getElementById(
            "depositAmount"
        );

    attachMoneyFormatting(
        amountInput
    );

    document
        .getElementById("depositForm")
        .addEventListener(
            "submit",
            async event => {
                event.preventDefault();

                const accountNumber =
                    document
                        .getElementById("depositAccountNumber")
                        .value
                        .trim();

                const amount =
                    parseMoney(
                        amountInput.value
                    );

                if (
                    !Number.isFinite(amount) ||
                    amount <= 0
                ) {
                    showToast(
                        "Enter a valid amount"
                    );

                    return;
                }

                const confirmed =
                    await showConfirmation({
                        title:
                            "Carry out deposit?",

                        text:
                            "Confirm the destination account and amount before continuing.",

                        details: [
                            {
                                label:
                                    "Account",

                                value:
                                    accountNumber
                            },

                            {
                                label:
                                    "Amount",

                                value:
                                    formatMoney(amount)
                            }
                        ],

                        confirmLabel:
                            "Confirm deposit"
                    });

                if (!confirmed) {
                    event.target.reset();
                    return;
                }

                const resultContainer =
                    document.getElementById(
                        "depositResult"
                    );

                try {
                    const result =
                        await apiRequest(
                            `/api/accounts/${encodeURIComponent(accountNumber)}/deposits`,
                            {
                                method:
                                    "POST",

                                body:
                                    JSON.stringify({
                                        amount
                                    })
                            }
                        );

                    resultContainer.innerHTML = `
                        <div class="result-card success-card">

                            <p class="eyebrow">
                                DEPOSIT COMPLETED
                            </p>

                            <h3>
                                ${formatMoney(result.amount)}
                            </h3>

                            <div class="credential-grid">

                                <div>
                                    <span>
                                        Transaction ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.transactionId)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Account ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.accountId)}
                                    </strong>
                                </div>

                                <div class="full-width">
                                    <span>
                                        Date
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.date)}
                                    </strong>
                                </div>

                            </div>

                            ${doneButton("depositResult")}

                        </div>
                    `;

                    attachDoneButton(
                        container
                    );

                    event.target.reset();
                } catch (error) {
                    resultContainer.innerHTML =
                        errorResult(
                            error.message,
                            "depositResult"
                        );

                    attachDoneButton(
                        container
                    );
                }
            }
        );
}

function renderWithdraw() {
    const container =
        document.getElementById(
            "withdrawContent"
        );

    container.innerHTML = `
        <form
            id="withdrawForm"
            class="operation-form"
        >
            <div class="form-grid">

                <div class="input-group">
                    <label for="withdrawAccountNumber">
                        Account Number
                    </label>

                    <input
                        id="withdrawAccountNumber"
                        type="text"
                        placeholder="Enter account number"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="withdrawAmount">
                        Amount
                    </label>

                    <input
                        id="withdrawAmount"
                        type="text"
                        inputmode="decimal"
                        placeholder="0.00"
                        required
                    >
                </div>

                <div class="input-group full-width">
                    <label for="withdrawPasskey">
                        Passkey
                    </label>

                    <input
                        id="withdrawPasskey"
                        type="password"
                        placeholder="Enter account passkey"
                        required
                    >
                </div>

            </div>

            <button
                class="primary-button operation-button"
                type="submit"
            >
                Complete withdrawal
            </button>
        </form>

        <div id="withdrawResult"></div>
    `;

    const amountInput =
        document.getElementById(
            "withdrawAmount"
        );

    attachMoneyFormatting(
        amountInput
    );

    document
        .getElementById("withdrawForm")
        .addEventListener(
            "submit",
            async event => {
                event.preventDefault();

                const accountNumber =
                    document
                        .getElementById("withdrawAccountNumber")
                        .value
                        .trim();

                const amount =
                    parseMoney(
                        amountInput.value
                    );

                const passKey =
                    document
                        .getElementById("withdrawPasskey")
                        .value
                        .trim();

                if (
                    !Number.isFinite(amount) ||
                    amount <= 0
                ) {
                    showToast(
                        "Enter a valid amount"
                    );

                    return;
                }

                const confirmed =
                    await showConfirmation({
                        title:
                            "Carry out withdrawal?",

                        text:
                            "Confirm the account and amount before withdrawing funds.",

                        details: [
                            {
                                label:
                                    "Account",

                                value:
                                    accountNumber
                            },

                            {
                                label:
                                    "Amount",

                                value:
                                    formatMoney(amount)
                            }
                        ],

                        confirmLabel:
                            "Confirm withdrawal"
                    });

                if (!confirmed) {
                    event.target.reset();
                    return;
                }

                const resultContainer =
                    document.getElementById(
                        "withdrawResult"
                    );

                try {
                    const result =
                        await apiRequest(
                            `/api/accounts/${encodeURIComponent(accountNumber)}/withdrawals`,
                            {
                                method:
                                    "POST",

                                body:
                                    JSON.stringify({
                                        amount,
                                        passKey
                                    })
                            }
                        );

                    resultContainer.innerHTML = `
                        <div class="result-card success-card">

                            <p class="eyebrow">
                                WITHDRAWAL COMPLETED
                            </p>

                            <h3>
                                ${formatMoney(result.amount)}
                            </h3>

                            <div class="credential-grid">

                                <div>
                                    <span>
                                        Transaction ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.transactionId)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Account ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.accountId)}
                                    </strong>
                                </div>

                                <div class="full-width">
                                    <span>
                                        Date
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.date)}
                                    </strong>
                                </div>

                            </div>

                            ${doneButton("withdrawResult")}

                        </div>
                    `;

                    attachDoneButton(
                        container
                    );

                    event.target.reset();
                } catch (error) {
                    resultContainer.innerHTML =
                        errorResult(
                            error.message,
                            "withdrawResult"
                        );

                    attachDoneButton(
                        container
                    );
                }
            }
        );
}

function renderTransfer() {
    const container =
        document.getElementById(
            "transferContent"
        );

    container.innerHTML = `
        <form
            id="transferForm"
            class="operation-form"
        >
            <div class="form-grid">

                <div class="input-group">
                    <label for="sourceAccountNumber">
                        Source Account
                    </label>

                    <input
                        id="sourceAccountNumber"
                        type="text"
                        placeholder="Enter source account"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="destinationAccountNumber">
                        Destination Account
                    </label>

                    <input
                        id="destinationAccountNumber"
                        type="text"
                        placeholder="Enter destination account"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="transferAmount">
                        Amount
                    </label>

                    <input
                        id="transferAmount"
                        type="text"
                        inputmode="decimal"
                        placeholder="0.00"
                        required
                    >
                </div>

                <div class="input-group">
                    <label for="sourcePasskey">
                        Source Passkey
                    </label>

                    <input
                        id="sourcePasskey"
                        type="password"
                        placeholder="Enter source passkey"
                        required
                    >
                </div>

                <div class="input-group full-width">
                    <label for="transferConcept">
                        Concept
                    </label>

                    <input
                        id="transferConcept"
                        type="text"
                        placeholder="Enter transfer concept"
                        required
                    >
                </div>

            </div>

            <button
                class="primary-button operation-button"
                type="submit"
            >
                Complete transfer
            </button>
        </form>

        <div id="transferResult"></div>
    `;

    const amountInput =
        document.getElementById(
            "transferAmount"
        );

    attachMoneyFormatting(
        amountInput
    );

    document
        .getElementById("transferForm")
        .addEventListener(
            "submit",
            async event => {
                event.preventDefault();

                const sourceAccountNumber =
                    document
                        .getElementById("sourceAccountNumber")
                        .value
                        .trim();

                const destinationAccountNumber =
                    document
                        .getElementById("destinationAccountNumber")
                        .value
                        .trim();

                const amount =
                    parseMoney(
                        amountInput.value
                    );

                const passKey =
                    document
                        .getElementById("sourcePasskey")
                        .value
                        .trim();

                const concept =
                    document
                        .getElementById("transferConcept")
                        .value
                        .trim();

                if (
                    sourceAccountNumber ===
                    destinationAccountNumber
                ) {
                    showToast(
                        "Source and destination accounts must be different"
                    );

                    return;
                }

                if (
                    !Number.isFinite(amount) ||
                    amount <= 0
                ) {
                    showToast(
                        "Enter a valid amount"
                    );

                    return;
                }

                const confirmed =
                    await showConfirmation({
                        title:
                            "Carry out transfer?",

                        text:
                            "Review the transfer information carefully before continuing.",

                        details: [
                            {
                                label:
                                    "Source account",

                                value:
                                    sourceAccountNumber
                            },

                            {
                                label:
                                    "Destination account",

                                value:
                                    destinationAccountNumber
                            },

                            {
                                label:
                                    "Amount",

                                value:
                                    formatMoney(amount)
                            },

                            {
                                label:
                                    "Concept",

                                value:
                                    concept
                            }
                        ],

                        confirmLabel:
                            "Confirm transfer"
                    });

                if (!confirmed) {
                    event.target.reset();
                    return;
                }

                const resultContainer =
                    document.getElementById(
                        "transferResult"
                    );

                try {
                    const result =
                        await apiRequest(
                            "/api/transfers",
                            {
                                method:
                                    "POST",

                                body:
                                    JSON.stringify({
                                        sourceAccountNumber,
                                        destinationAccountNumber,
                                        amount,
                                        concept,
                                        passKey
                                    })
                            }
                        );

                    resultContainer.innerHTML = `
                        <div class="result-card success-card">

                            <p class="eyebrow">
                                TRANSFER COMPLETED
                            </p>

                            <h3>
                                ${formatMoney(result.amount)}
                            </h3>

                            <div class="credential-grid">

                                <div>
                                    <span>
                                        Transfer ID
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.transferId)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Source Transaction
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.sourceTransactionId)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Destination Transaction
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.destinationTransactionId)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Source Account
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.sourceAccountNumber)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Destination Account
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.destinationAccountNumber)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Concept
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.concept)}
                                    </strong>
                                </div>

                                <div class="full-width">
                                    <span>
                                        Date
                                    </span>

                                    <strong>
                                        ${escapeHtml(result.date)}
                                    </strong>
                                </div>

                            </div>

                            ${doneButton("transferResult")}

                        </div>
                    `;

                    attachDoneButton(
                        container
                    );

                    event.target.reset();
                } catch (error) {
                    resultContainer.innerHTML =
                        errorResult(
                            error.message,
                            "transferResult"
                        );

                    attachDoneButton(
                        container
                    );
                }
            }
        );
}

function renderHistory() {
    const container =
        document.getElementById(
            "historyContent"
        );

    container.innerHTML = `
        <form
            id="historyForm"
            class="operation-form"
        >
            <div class="input-group">

                <label for="historyAccountNumber">
                    Account Number
                </label>

                <input
                    id="historyAccountNumber"
                    type="text"
                    placeholder="Enter account number"
                    required
                >

            </div>

            <button
                class="primary-button operation-button"
                type="submit"
            >
                View history
            </button>
        </form>

        <div id="historyResult"></div>
    `;

    document
        .getElementById("historyForm")
        .addEventListener(
            "submit",
            async event => {
                event.preventDefault();

                const accountNumber =
                    document
                        .getElementById("historyAccountNumber")
                        .value
                        .trim();

                const resultContainer =
                    document.getElementById(
                        "historyResult"
                    );

                try {
                    const result =
                        await apiRequest(
                            `/api/accounts/${encodeURIComponent(accountNumber)}/transactions`
                        );

                    const transactions =
                        Array.isArray(result.transactions)
                            ? result.transactions
                            : [];

                    const transactionHtml =
                        transactions.length
                            ? transactions
                                .map(transaction => `
                                    <div class="transaction-item">

                                        <div>
                                            <span class="transaction-type">
                                                ${escapeHtml(transaction.type)}
                                            </span>

                                            <h3>
                                                ${formatMoney(transaction.amount)}
                                            </h3>
                                        </div>

                                        <div class="transaction-details">

                                            <div>
                                                <strong>
                                                    Transaction:
                                                </strong>

                                                ${escapeHtml(
                                    transaction.transactionId ??
                                    transaction.id ??
                                    ""
                                )}
                                            </div>

                                            ${transaction.transferId
                                        ? `
                                                        <div>
                                                            <strong>
                                                                Transfer:
                                                            </strong>

                                                            ${escapeHtml(transaction.transferId)}
                                                        </div>
                                                    `
                                        : ""
                                    }

                                            ${transaction.sourceAccountNumber
                                        ? `
                                                        <div>
                                                            <strong>
                                                                From:
                                                            </strong>

                                                            ${escapeHtml(transaction.sourceAccountNumber)}
                                                        </div>
                                                    `
                                        : ""
                                    }

                                            ${transaction.destinationAccountNumber
                                        ? `
                                                        <div>
                                                            <strong>
                                                                To:
                                                            </strong>

                                                            ${escapeHtml(transaction.destinationAccountNumber)}
                                                        </div>
                                                    `
                                        : ""
                                    }

                                            ${transaction.concept
                                        ? `
                                                        <div>
                                                            <strong>
                                                                Concept:
                                                            </strong>

                                                            ${escapeHtml(transaction.concept)}
                                                        </div>
                                                    `
                                        : ""
                                    }

                                            <div>
                                                <strong>
                                                    Date:
                                                </strong>

                                                ${escapeHtml(
                                        transaction.currentDate ??
                                        transaction.date ??
                                        ""
                                    )}
                                            </div>

                                        </div>

                                    </div>
                                `)
                                .join("")
                            : `
                                <p class="operation-message">
                                    No transactions found for this account.
                                </p>
                            `;

                    resultContainer.innerHTML = `
                        <div class="history-wrapper">

                            <div class="result-card success-card">

                                <p class="eyebrow">
                                    ACCOUNT HISTORY
                                </p>

                                <h3>
                                    ${escapeHtml(
                        result.accountNumber ??
                        accountNumber
                    )}
                                </h3>

                                <div class="transaction-list">
                                    ${transactionHtml}
                                </div>

                                ${doneButton("historyResult")}

                            </div>

                        </div>
                    `;

                    attachDoneButton(
                        container
                    );
                } catch (error) {
                    resultContainer.innerHTML =
                        errorResult(
                            error.message,
                            "historyResult"
                        );

                    attachDoneButton(
                        container
                    );
                }
            }
        );
}




