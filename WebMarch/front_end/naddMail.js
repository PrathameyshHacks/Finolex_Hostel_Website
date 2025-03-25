document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector('form'); // The form element
    const statusMessage = document.createElement('p'); // User feedback message
    form.appendChild(statusMessage);

    // Set the regNo from localStorage to the "user" field
    const regNoFromStorage = localStorage.getItem("regNo");
    if (regNoFromStorage) {
        form.querySelector("input[name='user']").value = regNoFromStorage;
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Get form values
        const regNo = form.querySelector("input[name='user']").value;
        const currentEmail = form.querySelector("input[type='email']").value;
        const newEmail = form.querySelector("input[name='nwmail']").value;

        // Validate fields
        if (!regNo || !currentEmail || !newEmail) {
            statusMessage.textContent = "All fields are required!";
            statusMessage.style.color = "red";
            return;
        }

        try {
            // Send request to backend
            const response = await fetch("http://localhost:3000/admin/change-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ regNo, currentEmail, newEmail })
            });

            const result = await response.json();

            if (response.ok) {
                statusMessage.textContent = "Email changed successfully!";
                statusMessage.style.color = "green";
                form.reset();

                alert('Mail changed successfully!');
                window.location.href = 'adDash.html';
                
            } else {
                statusMessage.textContent = result.error || "Failed to change email.";
                statusMessage.style.color = "red";
            }
        } catch (error) {
            statusMessage.textContent = "Error changing email. Please try again.";
            statusMessage.style.color = "red";
        }
    });
});

// Log out the user by clearing localStorage and redirecting to the login page
function logout() {
    localStorage.removeItem('token');
    window.location.href = 'adLog.html';
}