document.addEventListener("DOMContentLoaded", async () => {
    const tableBody = document.getElementById("registerData");
    const searchInput = document.getElementById("searchRegNo");
    const deleteBtn = document.getElementById("deleteSelected");

    if (!tableBody || !searchInput || !deleteBtn) {
        console.error("One or more required elements not found. Check your HTML IDs.");
        return;
    }


    // Retrieve token from localStorage
    const token = localStorage.getItem('token');

    if (!token) {
        alert("You need to log in to view details.");
        window.location.href = "adLog.html"; // Redirect to login page
        return;
    }


    let studentData = []; // Store fetched data for searching

    // Fetch student data from the server
    async function fetchStudents() {
        try {
            const response = await fetch("http://localhost:3000/get-students");
            studentData = await response.json();
            renderTable(studentData);
        } catch (error) {
            console.error("Error fetching student data:", error);
        }
    }

    // Render student data in the table
    function renderTable(data) {
        tableBody.innerHTML = "";

        data.forEach((student, index) => {
            const row = document.createElement("tr");

            // Checkbox for selecting rows
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.classList.add("select-entry");
            checkbox.dataset.id = student._id;

            row.innerHTML = `
                <td></td> <!-- Placeholder for Checkbox -->
                <td>${index + 1}</td>
                <td>${student.regNo}</td>
                <td>${student.name}</td>
                <td>${student.building}</td>
                <td>${student.flat}</td>
                <td>${student.year} ${student.dept}</td>
                <td>${student.contactNo || "N/A"}</td>
                <td>${student.email || "N/A"}</td>
                <td>${student.parName}</td>
                <td>${student.parCont}</td>
                <td>${student.doj}</td>
            `;

            // Insert checkbox in the first column
            row.cells[0].appendChild(checkbox);

            tableBody.appendChild(row);
        });
    }

    // Search Functionality
    searchInput.addEventListener("input", () => {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const filteredData = studentData.filter(student =>
            student.regNo.toLowerCase().includes(searchTerm)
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
            const response = await fetch("http://localhost:3000/delete-students", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ids: selectedIds })
            });

            if (response.ok) {
                alert("Selected entries deleted successfully!");
                fetchStudents();
            } else {
                alert("Failed to delete entries.");
            }
        } catch (error) {
            console.error("Error deleting entries:", error);
        }
    });

    // Fetch student data on page load
    fetchStudents();
});
