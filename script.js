let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

const icons = {
    Food: "bi-cup-straw",
    Shopping: "bi-bag-fill",
    Bills: "bi-cash-stack",
    Transport: "bi-bus-front",
    Entertainment: "bi-controller",
    Health: "bi-heart-pulse",
    Education: "bi-book",
    Other: "bi-tag"
};

function showMessage(message, type = 'success') {
    const $messageBox = $('#messageBox');
    $messageBox.text(message).removeClass('success error').addClass(type).addClass('show');
    setTimeout(() => {
        $messageBox.removeClass('show');
    }, 3000);
}

function saveExpenses() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

function updateUI(filteredExpenses = expenses) {
    const $expenseList = $('#expenseList');
    $expenseList.empty();

    let total = 0;
    let categoryMap = {};

    if (filteredExpenses.length === 0) {
        $expenseList.append('<li class="list-group-item text-center text-muted">No expenses found with current filters.</li>');
    } else {
        filteredExpenses.forEach((e) => {
            total += parseFloat(e.amount);
            categoryMap[e.category] = (categoryMap[e.category] || 0) + parseFloat(e.amount);
            $expenseList.append(`
                <li class="list-group-item d-flex justify-content-between align-items-center expense-item">
                    <div>
                        <strong>${e.name}</strong> - ₹${parseFloat(e.amount).toFixed(2)}<br>
                        <small class="text-muted">${e.category}, ${e.date}</small>
                    </div>
                    <div>
                        <button class="btn btn-sm btn-danger delete-expense-btn" data-id="${e.id}">Delete</button>
                    </div>
                </li>
            `);
        });
    }

    $('#summaryTotal').text(total.toFixed(2));

    let categoryHTML = '';
    for (let cat in categoryMap) {
        let amt = categoryMap[cat];
        let percent = total > 0 ? ((amt / total) * 100).toFixed(1) : 0;
        categoryHTML += `
            <div class="col-md-4 col-sm-6">
                <div class="category-card">
                    <i class="bi ${icons[cat] || 'bi-tag'}"></i>
                    <strong> ${cat}</strong><br>
                    ₹${amt.toFixed(2)}<br>
                    <small>${percent}%</small>
                </div>
            </div>
        `;
    }
    $('#summaryCategories').html(categoryHTML || '<div class="col-12 text-muted">No categories to display.</div>');
}

function deleteExpense(idToDelete) {
    expenses = expenses.filter(e => e.id !== idToDelete);
    saveExpenses();
    applyFilters();
    showMessage('Expense deleted successfully!', 'success');
}

function applyFilters() {
    const cat = $('#filterCategory').val();
    const start = $('#startDate').val();
    const end = $('#endDate').val();
    const sort = $('#sortOption').val();

    let filtered = [...expenses];

    if (cat) filtered = filtered.filter(e => e.category === cat);
    if (start) filtered = filtered.filter(e => e.date >= start);
    if (end) filtered = filtered.filter(e => e.date <= end);

    if (sort === 'newest') {
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sort === 'oldest') {
        filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sort === 'high') {
        filtered.sort((a, b) => b.amount - a.amount);
    } else if (sort === 'low') {
        filtered.sort((a, b) => a.amount - b.amount);
    }

    updateUI(filtered);
}

$('#expenseForm').submit(function (e) {
    e.preventDefault();

    const name = $('#name').val().trim();
    const amount = parseFloat($('#amount').val());
    const category = $('#category').val();
    const date = $('#date').val();

    if (name && amount > 0 && category && date) {
        const newExpense = {
            id: 'exp-' + Date.now().toString() + Math.random().toString(36).substring(2, 9),
            name: name,
            amount: amount,
            category: category,
            date: date
        };
        expenses.push(newExpense);
        showMessage('Expense added successfully!', 'success');
        saveExpenses();
        applyFilters();
        this.reset();
    } else {
        showMessage('Please fill in all fields correctly (amount must be a positive number).', 'error');
    }
});

$('#expenseList').on('click', '.delete-expense-btn', function () {
    const idToDelete = $(this).data('id');
    deleteExpense(idToDelete);
});

$('#filterCategory, #startDate, #endDate, #sortOption').on('change', applyFilters);

$('#clearFiltersBtn').on('click', function () {
    $('#filterCategory').val('');
    $('#startDate').val('');
    $('#endDate').val('');
    $('#sortOption').val('');
    applyFilters();
    showMessage('Filters cleared!', 'success');
});

$(document).ready(function () {
    applyFilters();
});
