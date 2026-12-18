
const container = document.getElementById("container");
const add_btn = document.getElementById("add_btn");
let currentPage = 1;
const savedPageSize = Number(localStorage.getItem("expensesPerPage"));

let expensesPerPage = [5, 10, 20, 30, 40].includes(savedPageSize)
    ? savedPageSize
    : 10;
    
let allExpenses = [];

let currentReportPeriod = "daily";
let isPremiumUser = false;

const API_URL = "/expenses";
const AUTH_URL = "/auth";

// Sections
const loginSection = document.getElementById("loginSection");
const signupSection = document.getElementById("signupSection");
const dashboardSection = document.getElementById("dashboardSection");



const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
const forgotPasswordSection = document.getElementById("forgotPasswordSection");
const forgotPasswordForm = document.getElementById("forgotPasswordForm");
const backToLogin = document.getElementById("backToLogin");

forgotPasswordBtn.addEventListener("click", () => {
    document.getElementById("loginForm").style.display = "none";
    forgotPasswordBtn.style.display = "none";
    forgotPasswordSection.style.display = "block";
});

forgotPasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("forgotEmail").value;
    const message = document.getElementById("forgotPasswordMessage");

    try {
        message.innerText = "Sending email...";

        const response = await axios.post(
            "/password/forgotpassword",
            { email }
        );

        message.innerText = response.data.message;
        message.style.color = "green";

        forgotPasswordForm.reset();

    } catch (error) {
        message.innerText =
            error.response?.data?.message || "Unable to send email.";

        message.style.color = "red";
    }
});

backToLogin.addEventListener("click", () => {
    forgotPasswordSection.style.display = "none";
    document.getElementById("loginForm").style.display = "block";
    forgotPasswordBtn.style.display = "inline-block";
});


// Switch between Login and Signup
document.getElementById("showSignup").addEventListener("click", () => {
    loginSection.style.display = "none";
    signupSection.style.display = "block";
});

document.getElementById("showLogin").addEventListener("click", () => {
    signupSection.style.display = "none";
    loginSection.style.display = "block";
});


// Common headers for protected expense APIs
function getAuthHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}`
    };
}


// Show dashboard after login
function showDashboard() {
    loginSection.style.display = "none";
    signupSection.style.display = "none";
    dashboardSection.style.display = "block";

    fetchExpenses();
    fetchCurrentUser();
}


// Return to login if token is invalid or expired
function handleUnauthorized() {
    localStorage.removeItem("token");

    dashboardSection.style.display = "none";
    signupSection.style.display = "none";
    loginSection.style.display = "block";

    document.getElementById("loginMessage").innerText =
        "Session expired. Please login again.";
}


// SIGNUP API
document.getElementById("signupForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const userDetails = {
        name: document.getElementById("signupName").value,
        email: document.getElementById("signupEmail").value,
        password: document.getElementById("signupPassword").value
    };

    try {
        const response = await fetch(`${AUTH_URL}/signup`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userDetails)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Signup failed");
        }

        document.getElementById("signupMessage").innerText = data.message;

        document.getElementById("signupForm").reset();

        signupSection.style.display = "none";
        loginSection.style.display = "block";

        document.getElementById("loginEmail").value = userDetails.email;

    } catch (error) {
        document.getElementById("signupMessage").innerText = error.message;
    }
});


// LOGIN API
document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const userDetails = {
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
    };

    try {
        const response = await fetch(`${AUTH_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userDetails)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        // Save JWT token in browser
        localStorage.setItem("token", data.token);

        document.getElementById("loginMessage").innerText = "";

        document.getElementById("loginForm").reset();

        showDashboard();

    } catch (error) {
        document.getElementById("loginMessage").innerText = error.message;
    }
});


// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");

    container.innerHTML = "";

    dashboardSection.style.display = "none";
    signupSection.style.display = "none";
    loginSection.style.display = "block";

    document.getElementById("loginForm").reset();
});


// Fetch expenses from database
async function fetchExpenses() {
    try {
        const response = await fetch(API_URL, {
            headers: getAuthHeaders()
        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to fetch expenses");
        }

        const expenses = await response.json();

        allExpenses = expenses;
        currentPage = 1;

        displayExpensesPage();
        renderReport(currentReportPeriod);

    } catch (error) {
        console.log("Error fetching expenses:", error);
    }
}


// ADD EXPENSE

add_btn.addEventListener("click", async () => {

    const amount = document.getElementById("expense_amt").value;
    const description = document.getElementById("expense_des").value;

    // Category is generated by Gemini, so don't require user input
    if (!amount || !description.trim()) {
        alert("Please enter amount and description");
        return;
    }

    const expense = {
        amount,
        description
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(expense)
        });

        const data = await response.json();

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Failed to add expense");
        }

        alert("Expense added! AI Category: " + data.expense.category);

        document.getElementById("expense_amt").value = "";
        document.getElementById("expense_des").value = "";
        document.getElementById("expense_category").value = "";

        fetchExpenses();

    } catch (error) {
        console.error(error);
        alert(error.message || "Unable to add expense");
    }
});


// DISPLAY EXPENSE
function displayExpense(expense) {
    const div = document.createElement("div");
    const p = document.createElement("p");

    p.textContent = `${expense.amount} - ${expense.description} - ${expense.category}`;

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";

    editBtn.addEventListener("click", () => {
        editExpense(expense);
    });

    deleteBtn.addEventListener("click", () => {
        deleteExpense(expense.id);
    });

    div.appendChild(p);
    div.appendChild(editBtn);
    div.appendChild(deleteBtn);

    container.appendChild(div);
}


// EDIT EXPENSE
async function editExpense(expense) {
    const amount = prompt("Enter new amount:", expense.amount);
    const description = prompt("Enter new description:", expense.description);
    const category = prompt("Enter new category:", expense.category);

    if (amount === null || description === null || category === null) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${expense.id}`, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify({
                amount,
                description,
                category
            })
        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (response.ok) {
            alert("Expense updated successfully");
            fetchExpenses();
        } else {
            alert("Could not update expense");
        }

    } catch (error) {
        console.log(error);
    }
}


// DELETE EXPENSE
async function deleteExpense(id) {
    const confirmDelete = confirm("Are you sure you want to delete this expense?");

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders()
        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (response.ok) {
            alert("Expense deleted successfully");
           await fetchExpenses();
        } else {
            alert("Could not delete expense");
        }

    } catch (error) {
        console.log(error);
    }
}


// Check whether a token already exists when page opens
const savedToken = localStorage.getItem("token");

if (savedToken) {
    showDashboard();
} else {
    loginSection.style.display = "block";
    signupSection.style.display = "none";
    dashboardSection.style.display = "none";
}




const buyPremiumBtn = document.getElementById("buyPremiumBtn");

// Initialize Cashfree SDK
const cashfree = Cashfree({
    mode: "sandbox"
});

buyPremiumBtn.addEventListener("click", async () => {
    try {
        buyPremiumBtn.disabled = true;
        buyPremiumBtn.innerText = "Processing...";

        // 1. Ask backend to create an order
        const response = await fetch("/payment/create-order", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to create order");
        }

        // 2. Open Cashfree Checkout
        const result = await cashfree.checkout({
            paymentSessionId: data.paymentSessionId,
            redirectTarget: "_self"
        });

        console.log("Cashfree checkout result:", result);

    } catch (error) {
        console.error("Payment error:", error);
        alert(error.message || "Unable to start payment");
    } finally {
        buyPremiumBtn.disabled = false;
        buyPremiumBtn.innerText = "Buy Premium Membership";
    }
});


function showPremiumStatus(user) {

    isPremiumUser = user.isPremium === true;

const downloadBtn = document.getElementById("downloadReportBtn");
const downloadMessage = document.getElementById("downloadMessage");

downloadBtn.disabled = !isPremiumUser;
downloadMessage.style.display = isPremiumUser ? "none" : "block";
    const premiumMessage = document.getElementById("premiumMessage");
    const buyPremiumBtn = document.getElementById("buyPremiumBtn");

    if (user.isPremium === true) {
        premiumMessage.style.display = "block";
        buyPremiumBtn.style.display = "none";
    } else {
        premiumMessage.style.display = "none";
        buyPremiumBtn.style.display = "inline-block";
    }
}
async function fetchCurrentUser() {
    try {
        const response = await fetch(`${AUTH_URL}/me`, {
            method: "GET",
            headers: getAuthHeaders()
        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to fetch user");
        }

        showPremiumStatus(data);

    } catch (error) {
        console.error("Error fetching current user:", error);
    }
}


function renderReport(period = "daily") {
    const tableBody = document.getElementById("reportTableBody");

    const now = new Date();

    let filteredExpenses = allExpenses.filter(expense => {
        const expenseDate = new Date(expense.createdAt);

        if (period === "daily") {
            return expenseDate.toDateString() === now.toDateString();
        }

        if (period === "weekly") {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay());
            weekStart.setHours(0, 0, 0, 0);

            return expenseDate >= weekStart && expenseDate <= now;
        }

        if (period === "monthly") {
            return expenseDate.getMonth() === now.getMonth() &&
                   expenseDate.getFullYear() === now.getFullYear();
        }

        return true;
    });

    const totalExpenses = filteredExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount), 0
    );

    document.getElementById("totalExpenses").textContent =
        `₹${totalExpenses.toFixed(2)}`;

    tableBody.innerHTML = "";

    if (filteredExpenses.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">No records available</td>
            </tr>
        `;
        return;
    }

    filteredExpenses.forEach(expense => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${new Date(expense.createdAt).toLocaleDateString()}</td>
            <td>${expense.description}</td>
            <td>—</td>
            <td>₹${Number(expense.amount).toFixed(2)}</td>
        `;

        tableBody.appendChild(row);
    });
}

document.querySelectorAll("[data-period]").forEach(button => {
    button.addEventListener("click", () => {

        currentReportPeriod = button.dataset.period;

        document.querySelectorAll("[data-period]").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderReport(currentReportPeriod);
    });
});


document.getElementById("downloadReportBtn").addEventListener("click", () => {

    if (!isPremiumUser) {
        alert("Premium membership required!");
        return;
    }

    let csv = "Date,Description,Income,Expense\n";

    const now = new Date();

    const filteredExpenses = allExpenses.filter(expense => {
        const date = new Date(expense.createdAt);

        if (currentReportPeriod === "daily") {
            return date.toDateString() === now.toDateString();
        }

        if (currentReportPeriod === "weekly") {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay());
            weekStart.setHours(0, 0, 0, 0);

            return date >= weekStart && date <= now;
        }

        return date.getMonth() === now.getMonth() &&
               date.getFullYear() === now.getFullYear();
    });

    filteredExpenses.forEach(expense => {
        csv += `"${new Date(expense.createdAt).toLocaleDateString()}","${expense.description}",0,${expense.amount}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-report.csv";
    link.click();

    URL.revokeObjectURL(url);
});
function displayExpensesPage() {
    const container = document.getElementById("container");

    const totalPages = Math.max(
        1,
        Math.ceil(allExpenses.length / expensesPerPage)
    );

    // Make sure current page is valid
    currentPage = Math.min(currentPage, totalPages);

    // Calculate which expenses to display
    const startIndex = (currentPage - 1) * expensesPerPage;
    const endIndex = startIndex + expensesPerPage;

    const expensesToDisplay = allExpenses.slice(startIndex, endIndex);

    // Clear previous expenses
    container.innerHTML = "";

    // Display only 10 expenses
    expensesToDisplay.forEach(expense => {
        displayExpense(expense);
    });

    // Update pagination information
    document.getElementById("pageInfo").textContent =
        `Page ${currentPage} of ${totalPages}`;

    document.getElementById("prevPage").disabled = currentPage === 1;
    document.getElementById("nextPage").disabled =
        currentPage === totalPages;
}
document.getElementById("prevPage").addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        displayExpensesPage();
    }
});

document.getElementById("nextPage").addEventListener("click", () => {
    const totalPages = Math.ceil(allExpenses.length / expensesPerPage);

    if (currentPage < totalPages) {
        currentPage++;
        displayExpensesPage();
    }
});

const pageSizeSelect = document.getElementById("pageSize");

// Restore previously saved preference
pageSizeSelect.value = expensesPerPage;

pageSizeSelect.addEventListener("change", () => {
    expensesPerPage = Number(pageSizeSelect.value);

    // Save preference in localStorage
    localStorage.setItem("expensesPerPage", expensesPerPage);

    // Reset to first page
    currentPage = 1;

    // Refresh displayed expenses
    displayExpensesPage();
});
