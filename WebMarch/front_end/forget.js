document.addEventListener("DOMContentLoaded", () => {
    const forgetPasswordForm = document.getElementById("forgetPasswordForm");
    const verifyOtpForm = document.getElementById("verifyOtpForm");
    const resetPasswordForm = document.getElementById("resetPasswordForm");
    const statusMessage = document.getElementById("status");

    // Handle "Send OTP" form submission
    forgetPasswordForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const contact = document.getElementById("Frct").value;
        const role = document.getElementById("role").value; // Get selected role (User/Admin)

        const endpoint = role === "admin" ? "/admin/send-otp" : "/send-otp"; // Change API URL dynamically

        try {
            const response = await fetch(`http://192.168.10.60:3000${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contact }),
            });

            const result = await response.json();

            if (response.ok) {
                forgetPasswordForm.style.display = "none";
                verifyOtpForm.style.display = "block";
            } else {
                statusMessage.textContent = result.error;
                statusMessage.style.color = "red";
            }
        } catch (error) {
            statusMessage.textContent = "Error sending OTP. Please try again.";
            statusMessage.style.color = "red";
        }
    });

    // Handle "Verify OTP" form submission
    verifyOtpForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const contact = document.getElementById("Frct").value;
        const otp = document.getElementById("Eotp").value;
        const role = document.getElementById("role").value;

        const endpoint = role === "admin" ? "/admin/verify-otp" : "/verify-otp";

        try {
            const response = await fetch(`http://192.168.10.60:3000${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contact, otp }),
            });

            const result = await response.json();

            if (response.ok) {
                statusMessage.textContent = "OTP verified successfully!";
                statusMessage.style.color = "green";

                verifyOtpForm.style.display = "none";
                resetPasswordForm.style.display = "block";
            } else {
                statusMessage.textContent = result.error;
                statusMessage.style.color = "red";
            }
        } catch (error) {
            statusMessage.textContent = "Error verifying OTP. Please try again.";
            statusMessage.style.color = "red";
        }
    });

    // Handle "Reset Password" form submission
    resetPasswordForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const contact = document.getElementById("Frct").value;
        const newPassword = document.getElementById("Eotp2").value;
        const role = document.getElementById("role").value;

        const endpoint = role === "admin" ? "/admin/reset-password" : "/reset-password";

        try {
            const response = await fetch(`http://192.168.10.60:3000${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contact, newPassword }),
            });

            const result = await response.json();

            if (response.ok) {
                statusMessage.textContent = "Password reset successfully!";
                statusMessage.style.color = "green";

                resetPasswordForm.style.display = "none";
                forgetPasswordForm.style.display = "block";
                forgetPasswordForm.reset();
                verifyOtpForm.reset();
                resetPasswordForm.reset();

                if(role === "user") {

                    window.location.href = 'index.html';
                }
                else {

                    window.location.href = 'adLog.html';
                }

            } else {
                statusMessage.textContent = result.error;
                statusMessage.style.color = "red";
            }
        } catch (error) {
            statusMessage.textContent = "Error resetting password. Please try again.";
            statusMessage.style.color = "red";
        }
    });
});
