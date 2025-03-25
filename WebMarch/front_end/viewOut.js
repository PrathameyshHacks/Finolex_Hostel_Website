document.addEventListener("DOMContentLoaded", async () => {
    const tableBody = document.getElementById("registerData");
    const searchInput = document.getElementById("searchRegNo");
    const deleteBtn = document.getElementById("deleteSelected");

    let outingsData = []; // Store fetched data for searching

    // Retrieve token from localStorage
    const token = localStorage.getItem("token");

    if (!token) {
        alert("You need to log in to view details.");
        window.location.href = "adLog.html"; // Redirect to login page
        return;
    }

    // Function to fetch outing records from the server
    async function fetchOutings() {
        try {
            const response = await fetch("http://localhost:3000/get-outings");
            outingsData = await response.json(); // Store data
            renderTable(outingsData);
        } catch (error) {
            console.error("Error fetching outing records:", error);
        }
    }

    // Function to render the table with data
    function renderTable(data) {
        tableBody.innerHTML = ""; // Clear previous data

        data.forEach((outing, index) => {
            const row = document.createElement("tr");

            // Create checkbox for selection
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.classList.add("select-entry");
            checkbox.dataset.id = outing._id;

            // Create a dropdown for remark selection
            const remarkSelect = document.createElement("select");
            remarkSelect.classList.add("form-control");
            remarkSelect.innerHTML = `
                <option value="Pending" ${outing.remark === "Pending" ? "selected" : ""}>Pending</option>
                <option value="Allowed" ${outing.remark === "Allowed" ? "selected" : ""}>Allowed</option>
                <option value="Denied" ${outing.remark === "Denied" ? "selected" : ""}>Denied</option>
            `;
            
            // If the remark is already updated, replace the select with text
            if (outing.remark !== "Pending") {
                const remarkText = document.createElement("span");
                remarkText.textContent = outing.remark;
                row.appendChild(remarkText);
            } else {
                // Update remark when selection changes
                remarkSelect.addEventListener("change", async () => {
                    const newRemark = remarkSelect.value;
                    
                    const confirmUpdate = confirm(`Are you sure you want to set remark as "${newRemark}"?`);
                    if (!confirmUpdate) {
                        remarkSelect.value = "Pending"; // Reset dropdown if canceled
                        return;
                    }

                    try {
                        const response = await fetch(`http://localhost:3000/update-outing-remark/${outing._id}`, {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ remark: newRemark })
                        });

                        const result = await response.json();
                        if (response.ok) {
                            alert(result.message);

                            // Replace the dropdown with text after update
                            const remarkText = document.createElement("span");
                            remarkText.textContent = newRemark;
                            remarkSelect.replaceWith(remarkText);
                        } else {
                            alert(result.error);
                        }
                    } catch (error) {
                        console.error("Error updating remark:", error);
                    }
                });
            }

            // Append row data
            row.innerHTML = `
                <td>${index + 1}</td>  <!-- Sr. No. -->
                <td>${outing.regNo}</td>
                <td>${outing.name}</td>
                <td>${outing.destination}</td>
                <td>${outing.contact}</td>
                <td>${outing.date}</td>
                <td>${outing.time}</td>
                <td>${outing.expectedDate}</td>
                <td>${outing.expectedTime}</td>
                <td>${outing.inDate ? outing.inDate : "--"}</td>
                <td>${outing.inTime ? outing.inTime : "--"}</td>
                <td>${outing.conveyedToParents}</td>                
            `;

            // Append checkbox
            const checkboxCell = document.createElement("td");
            checkboxCell.appendChild(checkbox);
            row.insertBefore(checkboxCell, row.firstChild);

            // Append dropdown or text for remark
            const remarkCell = document.createElement("td");
            if (outing.remark === "Pending") {
                remarkCell.appendChild(remarkSelect);
            } else {
                remarkCell.textContent = outing.remark;
            }
            row.appendChild(remarkCell);

            tableBody.appendChild(row);
        });
    }

    // Function to filter table based on Reg No.
    searchInput.addEventListener("input", () => {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const filteredData = outingsData.filter(entry =>
            entry.regNo.toLowerCase().includes(searchTerm)
        );
        renderTable(filteredData);
    });

    // Function to delete selected entries
    deleteBtn.addEventListener("click", async () => {
        const selectedIds = Array.from(document.querySelectorAll(".select-entry:checked")).map(checkbox => checkbox.dataset.id);

        if (selectedIds.length === 0) {
            alert("Please select at least one entry to delete.");
            return;
        }

        if (!confirm("Are you sure you want to delete selected entries?")) return;

        try {
            const response = await fetch("http://localhost:3000/delete-outings", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ids: selectedIds })
            });

            if (response.ok) {
                alert("Selected entries deleted successfully!");
                fetchOutings(); // Refresh table
            } else {
                alert("Failed to delete entries.");
            }
        } catch (error) {
            console.error("Error deleting entries:", error);
        }
    });

    // Fetch outing records when the page loads
    fetchOutings();
});