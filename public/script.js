
const container = document.getElementById("container");
const add_btn = document.getElementById("add_btn");

const API_URL = "http://localhost:3000/expenses";

// Fetch expenses from database
async function fetchExpenses() {
    try {
        const response = await fetch(API_URL);
        const expenses = await response.json();

        container.innerHTML = "";

        expenses.forEach((expense) => {
            displayExpense(expense);
        });

    } catch (error) {
        console.log("Error fetching expenses:", error);
    }
}

// Add expense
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
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(expense)
        });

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

// Display expense
function displayExpense(expense) {
    const div = document.createElement('div');

    const p = document.createElement('p');

    p.textContent = `${expense.amount} - ${expense.description} - ${expense.category}`;

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';

    editBtn.addEventListener('click', () => {
        editExpense(expense);
    });

    deleteBtn.addEventListener('click', () => {
        deleteExpense(expense.id);
    });

    div.appendChild(p);
    div.appendChild(editBtn);
    div.appendChild(deleteBtn);

    container.appendChild(div);
}

async function editExpense(expense) {
    const amount = prompt('Enter new amount:', expense.amount);
    const description = prompt('Enter new description:', expense.description);
    const category = prompt('Enter new category:', expense.category);

    if (amount === null || description === null || category === null) {
        return;
    }

    const response = await fetch(`${API_URL}/${expense.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            amount,
            description,
            category
        })
    });

    if (response.ok) {
        alert('Expense updated successfully');
        fetchExpenses();
    } else {
        alert('Could not update expense');
    }
}

async function deleteExpense(id) {
    const confirmDelete = confirm('Are you sure you want to delete this expense?');

    if (!confirmDelete) return;

    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
    });

    if (response.ok) {
        alert('Expense deleted successfully');
        fetchExpenses();
    } else {
        alert('Could not delete expense');
    }
}
// Load expenses whenever page opens or refreshes
fetchExpenses();
