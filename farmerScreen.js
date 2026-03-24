document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('addStockForm');
    const tableBody = document.getElementById('inventoryTableBody');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get values
        const type = document.getElementById('cropType').value;
        const name = document.getElementById('cropName').value;
        const qty = document.getElementById('quantity').value;
        const price = document.getElementById('price').value;

        // Create new row dynamically
        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td><strong>${name}</strong><br><span class="text-xs">${type}</span></td>
            <td>${qty} Kg</td>
            <td>₹${price}/Kg</td>
            <td><span class="status-badge status-active">Active</span></td>
        `;

        // Add to top of the table
        tableBody.insertBefore(newRow, tableBody.firstChild);

        // Show Success Alert
        alert(`Successfully listed ${qty}Kg of ${name} at ₹${price}/Kg!`);

        // Reset Form
        form.reset();
    });
});