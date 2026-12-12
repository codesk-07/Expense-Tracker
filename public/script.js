
const container = document.getElementById("container");
const add_btn = document.getElementById("add_btn");

const API_URL = "/expenses";
const AUTH_URL = "/auth";

// Sections
const loginSection = document.getElementById("loginSection");
const signupSection = document.getElementById("signupSection");
const dashboardSection = document.getElementById("dashboardSection");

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

        container.innerHTML = "";

        expenses.forEach((expense) => {
            displayExpense(expense);
        });

    } catch (error) {
        console.log("Error fetching expenses:", error);
    }
}


// ADD EXPENSE
add_btn.addEventListener("click", async () => {

    const amount = document.getElementById("expense_amt").value;
    const description = document.getElementById("expense_des").value;
    const category = document.getElementById("expense_category").value;

    if (!amount || !description.trim() || !category) {
        alert("Please fill all fields");
        return;
    }

    const expense = {
        amount,
        description,
        category
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(expense)
        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to add expense");
        }

        document.getElementById("expense_amt").value = "";
        document.getElementById("expense_des").value = "";
        document.getElementById("expense_category").value = "";

        fetchExpenses();

    } catch (error) {
        console.log(error);
        alert("Unable to add expense");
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
            fetchExpenses();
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