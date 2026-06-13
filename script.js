const container = document.getElementById("container");
const add_btn = document.getElementById("add_btn");
add_btn.addEventListener("click", () => {
    const exp_amt = document.getElementById('expense_amt').value;
    const exp_des = document.getElementById('expense_des').value;
    const exp_cate = document.getElementById('expense_category').value;


    const expense = {
        id: Date.now(),
        amount: exp_amt,
        description: exp_des,
        category: exp_cate
    };

    let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    expenses.push(expense);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    displayExpense(expense);


    document.getElementById('expense_amt').value = "";
    document.getElementById('expense_des').value = "";
    document.getElementById('expense_category').value = "";



});


function displayExpense(expense) {
    const div = document.createElement("div");
    div.innerHTML = `
    <p> 
    ${expense.amount}- ${expense.description}-${expense.category}
    </p>
    <button class ="edit_btn btn btn-warning" >Edit</button>
    <button class="delete_btn btn btn-danger">Delete</button>
    `;




    const deleteBtn = div.querySelector(".delete_btn");
    const editBtn = div.querySelector(".edit_btn");

    deleteBtn.addEventListener("click", () => {
    let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

        expenses = expenses.filter((item) => item.id !== expense.id);

        localStorage.setItem("expenses", JSON.stringify(expenses));


    
    div.remove();
});

editBtn.addEventListener("click", () => {
    document.getElementById('expense_amt').value = expense.amount;
    document.getElementById('expense_des').value = expense.description;
    document.getElementById('expense_category').value = expense.category;
     let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

        expenses = expenses.filter((item) => item.id !== expense.id);

        localStorage.setItem("expenses", JSON.stringify(expenses));


    div.remove();
});


container.appendChild(div);

}

const savedExpense = JSON.parse(localStorage.getItem("expenses")) || [];
savedExpense.forEach((expense) => {
    displayExpense(expense);
});




