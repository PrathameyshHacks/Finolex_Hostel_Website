document.addEventListener('DOMContentLoaded', function () {
    // Retrieve token from localStorage
    const token = localStorage.getItem('token');

    if (!token) {
        alert("You need to log in to view your account details.");
        window.location.href = "index.html"; // Redirect to login page
        return;
    }

    // Retrieve stored user details
    const userName = localStorage.getItem('userName') || "";
    const contactNo = localStorage.getItem('contactNo') || "";

    console.log("Fetched Name from localStorage:", userName);
    console.log("Fetched Contact No from localStorage:", contactNo);

    // Set form values after ensuring elements are loaded
    setTimeout(() => {
        const nameInput = document.querySelector('input[name="user"]');
        const contactInput = document.getElementById("mobileNo");
        const dateInput = document.getElementById("IpDt"); // Use ID "IpDt"


        if (nameInput) {
            nameInput.value = userName;
        } else {
            console.error("Name input field not found!");
        }

        if (contactInput) {
            contactInput.value = contactNo;
        } else {
            console.error("Contact input field not found!");
        }
        // Restrict future dates
        if (dateInput) {
            const today = new Date().toISOString().split("T")[0]; // Get current date in YYYY-MM-DD format
            console.log("Setting max date to:", today);
            dateInput.setAttribute("max", today);
        } else {
            console.error("Date input field not found!");
        }
        
    }, 500); // Delay to ensure elements exist

    // Fetch outing or complaint data if applicable
    if (document.getElementById("registerData")) {
        fetchUserOutings();
    }
});

// Function to fetch and display user's outing/complaint data
async function fetchUserOutings() {
    const token = localStorage.getItem("token");
    const regNo = localStorage.getItem("regNo");
    const registerData = document.getElementById("registerData");

    try {
        const response = await fetch(`http://localhost:3000/complains/${regNo}`, {
            headers: { "Authorization": `Bearer ${token}` },
        });

        if (!response.ok) throw new Error("Failed to fetch complain data.");

        const complains = await response.json();
        registerData.innerHTML = ""; // Clear previous data

        if (complains.length === 0) {
            registerData.innerHTML = `<tr><td colspan="7" class="text-center">No complain records found</td></tr>`;
            return;
        }

        complains.forEach(complain => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${complain.regNo}</td>
                <td>${complain.name}</td>
                <td>${complain.building}</td>
                <td>${complain.flat}</td>
                <td>${complain.subject}</td>
                <td>${complain.contact}</td>
                <td>${complain.date}</td>
                <td>${complain.remark}</td>
            `;
            registerData.appendChild(row);
        });

    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

// Function to handle complaint submission
document.getElementById('complaintForm')?.addEventListener('submit', async function (event) {
    event.preventDefault();

    const token = localStorage.getItem('token');

    if (!token) {
        alert("You need to log in to submit a complaint.");
        window.location.href = "index.html";
        return;
    }

    const name = document.querySelector('input[name="user"]').value;
    const building = document.querySelector('select[name="opt"]').value;
    const flat = document.querySelector('input[placeholder="K-88-B1"]').value;
    const contact = document.getElementById('mobileNo').value;
    const subject = document.querySelector('input[name="subject"]').value;
    const date = document.querySelector('input[name="date"]').value;

    try {
        const response = await fetch('http://localhost:3000/complaints', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ name, building, flat, contact, subject, date }),
        });

        if (response.ok) {
            document.getElementById('status').textContent = 'Complaint registered successfully!';
            document.getElementById('status').style.color = 'green';
            alert('Complaint registered successfully!');
            setTimeout(() => {
                window.location.href = 'lii.html';
            }, 100);
        } else {
            const errorData = await response.json();
            document.getElementById('status').textContent = `Error: ${errorData.error}`;
            document.getElementById('status').style.color = 'red';
            alert(`Error: ${errorData.error}`);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('status').textContent = `Error: ${error.message}`;
        document.getElementById('status').style.color = 'red';
        alert(`Error: ${error.message}`);
    }
});

// Function to log out the user
function logout() {
    localStorage.clear(); // Clear all stored user data
    window.location.href = 'index.html';
}
