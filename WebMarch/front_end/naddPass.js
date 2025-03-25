document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector('form'); // The form element
    const statusMessage = document.createElement('p'); // Status message for user feedback
    form.appendChild(statusMessage); // Append status message to the form

    // Set the regNo from localStorage to the "user" field (registration number input)
    const regNoFromStorage = localStorage.getItem("regNo");
    if (regNoFromStorage) {
        form.querySelector("input[name='user']").value = regNoFromStorage; // Automatically fill the regNo field
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault(); // Prevent form from submitting the default way

        // Get values from the form
        const regNo = form.querySelector("input[name='user']").value;
        const currentPassword = form.querySelector("input[type='password']").value;
        const newPassword = form.querySelector("input[name='nwpass']").value;

        // Validation
        if (!regNo || !currentPassword || !newPassword) {
            statusMessage.textContent = "All fields are required!";
            statusMessage.style.color = "red";
            return;
        }

        // Sending a POST request to change the password
        try {
            const response = await fetch("http://localhost:3000/admin/change-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    regNo,
                    currentPassword,
                    newPassword
                })
            });

            const result = await response.json();

            if (response.ok) {
                statusMessage.textContent = "Password changed successfully!";
                statusMessage.style.color = "green";
                form.reset(); // Reset form fields after successful password change

                alert('Password changed successfully!');
                window.location.href = 'adDash.html';

            } else {
                statusMessage.textContent = result.error || "Failed to change password.";
                statusMessage.style.color = "red";
            }
        } catch (error) {
            statusMessage.textContent = "Error changing password. Please try again.";
            statusMessage.style.color = "red";
        }
    });
});

// Log out the user by clearing localStorage and redirecting to the login page
function logout() {
    localStorage.removeItem('token');
    window.location.href = 'adLog.html';
}