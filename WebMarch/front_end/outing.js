document.addEventListener("DOMContentLoaded", async function () {
    const token = localStorage.getItem("token");
    const regNo = localStorage.getItem("regNo");

    if (!token || !regNo) {
        alert("You need to log in to view your outing records.");
        window.location.href = "index.html";
        return;
    }

    // Auto-fill form with user details if available
    const userName = localStorage.getItem("userName");
    const contactNo = localStorage.getItem("contactNo");

    if (document.querySelector("#outingForm")) {
        if (userName) document.getElementById("name").value = userName;
        if (contactNo) document.getElementById("myNo").value = contactNo;
    }

    if (document.getElementById("registerData")) {
        fetchUserOutings();
    }

    // Handle "Other" destination visibility
    const destinationSelect = document.getElementById("destination");
    const otherDestBox = document.querySelector("input[name='customDestination']");

    destinationSelect.addEventListener("change", function () {
        if (this.value === "Other") {
            otherDestBox.style.display = "block";
            otherDestBox.setAttribute("required", "true");
        } else {
            otherDestBox.style.display = "none";
            otherDestBox.removeAttribute("required");
        }
    });
});

// Fetch & display user's outing data
// Fetch & display user's outing data
async function fetchUserOutings() {
    const token = localStorage.getItem("token");
    const regNo = localStorage.getItem("regNo");
    const registerData = document.getElementById("registerData");

    try {
        const response = await fetch(`http://localhost:3000/outings/${regNo}`, {
            headers: { "Authorization": `Bearer ${token}` },
        });

        if (!response.ok) throw new Error("Failed to fetch outing data.");
        const outings = await response.json();

        registerData.innerHTML = "";
        if (outings.length === 0) {
            registerData.innerHTML = `<tr><td colspan="12" class="text-center">No outing records found</td></tr>`;
            return;
        }

        outings.forEach(outing => {
            const isAllowed = outing.remark && outing.remark.toLowerCase() === "allowed";

            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${outing.regNo}</td>
                <td>${outing.name}</td>
                <td>${outing.contact}</td>
                <td>${outing.destination}</td>
                <td>${outing.date}</td>
                <td>${outing.time}</td>
                <td>${outing.expectedDate}</td>
                <td>${outing.expectedTime ? outing.expectedTime : "Not Provided"}</td>
                <td>
                    ${outing.inDate ? outing.inDate : `<input type="date" class="form-control in-date" data-id="${outing._id}" ${isAllowed ? "" : "disabled"}>`}
                </td>                
                <td>
                    ${outing.inTime ? outing.inTime : `<input type="time" class="form-control in-time" data-id="${outing._id}" ${isAllowed ? "" : "disabled"}>`}
                </td>
                <td>${outing.conveyedToParents}</td>
                <td>${outing.remark}</td>
            `;
            registerData.appendChild(row);
        });

        // Attach event listeners for In Time and In Date updates (only if enabled)
        document.querySelectorAll(".in-time:not([disabled])").forEach(input => {
            input.addEventListener("change", updateInTime);
        });

        document.querySelectorAll(".in-date:not([disabled])").forEach(input => {
            input.addEventListener("change", updateInDate);
        });

    } catch (error) {
        console.error("Error fetching data:", error);
    }
}


// Function to update "In Time"
async function updateInTime(event) {
    const outingId = event.target.dataset.id;
    const inTimeValue = event.target.value;
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`http://localhost:3000/outings/${outingId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ inTime: inTimeValue }),
        });

        if (!response.ok) throw new Error("Failed to update In Time.");

        event.target.outerHTML = inTimeValue; // Replace input with text
        alert("In Time updated successfully!");
    } catch (error) {
        console.error("Error updating In Time:", error);
        alert("Failed to update In Time. Try again.");
    }
}

// Function to update "In Date"
async function updateInDate(event) {
    const outingId = event.target.dataset.id;
    const inDateValue = event.target.value;
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`http://localhost:3000/outings/${outingId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ inDate: inDateValue }),
        });

        if (!response.ok) throw new Error("Failed to update In Date.");

        event.target.outerHTML = inDateValue; // Replace input with text
        alert("In Date updated successfully!");
    } catch (error) {
        console.error("Error updating In Date:", error);
        alert("Failed to update In Date. Try again.");
    }
}

// Handle outing form submission
document.getElementById("outingForm")?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
        alert("You need to log in.");
        window.location.href = "index.html";
        return;
    }

    let destination = document.getElementById("destination").value;
    const customDestination = document.querySelector("input[name='customDestination']").value.trim();
    
    if (destination === "Other") {
        if (!customDestination) {
            alert("Please specify your destination.");
            return;
        }
        destination = customDestination;
    }

    const outingData = {
        regNo: localStorage.getItem("regNo"),
        name: document.getElementById("name").value,
        destination,
        contact: document.getElementById("myNo").value,
        time: document.getElementById("time").value,
        date: document.getElementById("date").value,
        expectedDate: document.getElementById("date1").value,
        expectedTime: document.getElementById("extime").value,
        conveyedToParents: document.getElementById("conPar").value
    };

    try {
        const response = await fetch("http://localhost:3000/outings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify(outingData),
        });

        if (response.ok) {
            alert("Outing registered successfully!");
            window.location.href = "lii.html";
        } else {
            const errorData = await response.json();
            alert(`Error: ${errorData.error}`);
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Failed to register outing. Try again.");
    }
});

// Logout function
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("regNo");
    window.location.href = "index.html";
}