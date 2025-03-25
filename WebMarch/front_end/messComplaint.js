document.addEventListener('DOMContentLoaded', function () {

    // Retrieve token from localStorage
    const token = localStorage.getItem('token');

    if (!token) {
        alert("You need to log in to view your account details.");
        window.location.href = "index.html"; // Redirect to login page
        return;
    }

    // Autofill user details from localStorage
    const userName = localStorage.getItem('userName');
    const contactNo = localStorage.getItem('contactNo');
    const regNo = localStorage.getItem('regNo'); // Retrieve regNo

    // Fill the form fields with user details (if on outing registration page)
    const nameField = document.querySelector('input[name="user"]');
    const contactField = document.querySelector('input[name="mobileNo"]');

    if (nameField) nameField.value = userName || "";
    if (contactField) contactField.value = contactNo || "";

    // Restrict future dates in the date input field
    const dateInput = document.querySelector('input[name="date"]');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('max', today); // Set max to today's date
    }

    // If on "outData.html", fetch the user's outing data
    if (document.getElementById("registerData")) {
        fetchUserOutings();
    }
});

// Function to fetch and display user's outing data
async function fetchUserOutings() {
    const token = localStorage.getItem("token");
    const regNo = localStorage.getItem("regNo");
    const registerData = document.getElementById("registerData");

    try {
        const response = await fetch(`http://localhost:3000/mesCom/${regNo}`, {
            headers: { "Authorization": `Bearer ${token}` },
        });

        if (!response.ok) throw new Error("Failed to fetch outing data.");

        const mesCom = await response.json();
        registerData.innerHTML = ""; // Clear previous data

        if (mesCom.length === 0) {
            registerData.innerHTML = `<tr><td colspan="7" class="text-center">No outing records found</td></tr>`;
            return;
        }

        mesCom.forEach(outing => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${outing.regNo}</td>
                <td>${outing.name}</td>
                <td>${outing.year}</td>
                <td>${outing.branch}</td>
                <td>${outing.subject}</td>
                <td>${outing.mobileNo}</td>
                <td>${outing.date}</td>
                <td>${outing.remark}</td>
            `;
            registerData.appendChild(row);
        });

    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

// Handle form submission for mess complaint
document.getElementById('messComplaintForm')?.addEventListener('submit', async function (event) {
    event.preventDefault();

    const token = localStorage.getItem('token');

    if (!token) {
        alert("You need to log in to view your account details.");
        window.location.href = "index.html"; // Redirect to login page
        return;
    }

    const name = document.querySelector('input[name="user"]').value;
    const year = document.querySelector('select[name="year"]').value; // Changed to select
    const branch = document.querySelector('select[name="branch"]').value; // Changed to select
    const subject = document.querySelector('input[name="subject"]').value;
    const mobileNo = document.querySelector('input[name="mobileNo"]').value;
    const date = document.querySelector('input[name="date"]').value;
    const regNo = localStorage.getItem('regNo'); // Retrieve regNo

    if (!regNo) {
        alert('Registration number is missing.');
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/messComplaints', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`, // Include token
            },
            body: JSON.stringify({
                name,
                year,
                branch,
                subject,
                mobileNo,
                date,
                regNo // Include regNo in the request body
            }),
        });

        if (response.ok) {
            const data = await response.json();
            document.getElementById('status').textContent = 'Complaint registered successfully!';
            document.getElementById('status').style.color = 'green';
            alert('Complaint registered successfully!');
            setTimeout(() => {
                window.location.href = 'lii.html';
            }, 100); // Delay to show the success message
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

// Log out the user by clearing localStorage and redirecting to the login page
function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}