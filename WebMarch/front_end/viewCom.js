document.addEventListener("DOMContentLoaded", async () => {
    const tableBody = document.getElementById("registerData");
    const searchInput = document.getElementById("searchRegNo");
    const deleteBtn = document.getElementById("deleteSelected");

    if (!searchInput || !deleteBtn) {
        console.error("Search or delete button element not found. Check your HTML IDs.");
        return;
    }

    // Retrieve token from localStorage
    const token = localStorage.getItem('token');

    if (!token) {
        alert("You need to log in to view details.");
        window.location.href = "adLog.html"; // Redirect to login page
        return;
    }

    let complaintsData = []; // Store fetched data for searching

    async function fetchComplaints() {
        try {
            const response = await fetch("http://localhost:3000/get-complaints");
            complaintsData = await response.json();
            renderTable(complaintsData);
        } catch (error) {
            console.error("Error fetching complaints:", error);
        }
    }

    function renderTable(data) {
        tableBody.innerHTML = "";

        data.forEach((complaint, index) => {
            const row = document.createElement("tr");

            // Checkbox for selecting multiple rows
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.classList.add("select-entry");
            checkbox.dataset.id = complaint._id;

            // Remark Input (Editable only when "Pending")
            const remarkInput = document.createElement("input");
            remarkInput.type = "text";
            remarkInput.classList.add("form-control");
            remarkInput.value = complaint.remark;
            remarkInput.placeholder = "Pending";
            remarkInput.readOnly = complaint.remark !== "Pending"; // Editable only if Pending

            // Confirm before updating remark
            remarkInput.addEventListener("blur", async () => {
                const newRemark = remarkInput.value.trim();

                if (complaint.remark === "Pending" && newRemark !== "" && newRemark !== "Pending") {
                    const confirmUpdate = confirm("Are you sure you want to update the remark?");
                    
                    if (confirmUpdate) {
                        try {
                            const response = await fetch(`http://localhost:3000/update-complaint-remark/${complaint._id}`, {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ remark: newRemark })
                            });

                            const result = await response.json();
                            if (response.ok) {
                                alert(result.message);
                                remarkInput.readOnly = true;
                            } else {
                                alert(result.error);
                            }
                        } catch (error) {
                            console.error("Error updating remark:", error);
                        }
                    } else {
                        // Restore previous value if canceled
                        remarkInput.value = complaint.remark;
                    }
                }
            });

            // Append row data (Without extra remark field)
            row.innerHTML = `
                <td>${index + 1}</td>  
                <td>${complaint.regNo}</td>
                <td>${complaint.name}</td>
                <td>${complaint.building}</td>
                <td>${complaint.flat}</td>
                <td>${complaint.subject}</td>
                <td>${complaint.contact || "N/A"}</td>
                <td>${complaint.date}</td>
            `;

            // Append Checkbox
            const checkboxCell = document.createElement("td");
            checkboxCell.appendChild(checkbox);
            row.insertBefore(checkboxCell, row.firstChild);

            // Append Remark Field
            const remarkCell = document.createElement("td");
            remarkCell.appendChild(remarkInput);
            row.appendChild(remarkCell);

            tableBody.appendChild(row);
        });
    }

    // Search Functionality
    searchInput.addEventListener("input", () => {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const filteredData = complaintsData.filter(entry =>
            entry.regNo.toLowerCase().includes(searchTerm)
        );
        renderTable(filteredData);
    });

    // Delete Selected Entries
    deleteBtn.addEventListener("click", async () => {
        const selectedIds = Array.from(document.querySelectorAll(".select-entry:checked")).map(checkbox => checkbox.dataset.id);

        if (selectedIds.length === 0) {
            alert("Please select at least one entry to delete.");
            return;
        }

        if (!confirm("Are you sure you want to delete selected entries?")) return;

        try {
            const response = await fetch("http://localhost:3000/delete-complaints", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ids: selectedIds })
            });

            if (response.ok) {
                alert("Selected entries deleted successfully!");
                fetchComplaints();
            } else {
                alert("Failed to delete entries.");
            }
        } catch (error) {
            console.error("Error deleting entries:", error);
        }
    });

    fetchComplaints();
});