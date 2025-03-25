document.addEventListener("DOMContentLoaded", async function () {
    const token = localStorage.getItem('token');
    if (!token) {
        alert("You need to log in to view your account details.");
        window.location.href = "adLog.html";
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/adminAcc', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` },
        });

        if (!response.ok) throw new Error('Failed to fetch account details');

        const userData = await response.json();
        document.getElementById("regNo").value = userData.regNo;
        document.getElementById("email").value = userData.email;
        document.getElementById("name").value = userData.name;
        document.getElementById("conNo").value = userData.contact;
    } catch (error) {
        console.error('❌ Fetch Error:', error);
        alert('Error fetching account details');
    }
});

// Enable Editing
function enableEditing() {
    document.getElementById("name").removeAttribute("readonly");
    document.getElementById("conNo").removeAttribute("readonly");

    document.getElementById("name").focus();
    document.getElementById("conNo").focus();

    document.getElementById("saveBtn").style.display = 'inline-block';
    document.getElementById("editBtn").style.display = 'none';
}

// Save Changes
async function saveContact() {
    const newName = document.getElementById("name").value.trim();
    const newContact = document.getElementById("conNo").value.trim();
    const token = localStorage.getItem('token');

    if (!newName || !newContact) {
        alert("Please fill out all fields.");
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/adminAcc', {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName, contact: newContact }),
        });

        if (!response.ok) throw new Error('Error updating information');

        alert('Profile updated successfully!');
        window.location.href = 'adDash.html';
    } catch (error) {
        console.error('❌ Update Error:', error);
        alert('Failed to update profile');
    }
}

// Log out
function logout() {
    localStorage.removeItem('token');
    window.location.href = 'adLog.html';
}
