document.addEventListener("DOMContentLoaded", function () {
    // Retrieve the token from localStorage
    const token = localStorage.getItem('token');
    
    // Check if the token exists
    if (!token) {
        alert("You need to log in to view your account details.");
        window.location.href = "index.html"; // Redirect to login page
        return;
    }

    // Fetch user data from the backend (protected route)
    fetch('http://localhost:3000/myaccount', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error fetching account details');
        }
        return response.json();
    })
    .then(userData => {
        console.log("User Data from Backend:", userData); // Debugging: Check backend response

        // Ensure userData exists before assigning values
        if (!userData) {
            alert("Failed to retrieve user data.");
            return;
        }

        // Assign values only if they exist, otherwise keep the field empty
        document.getElementById("regNo").value = userData.regNo || "";
        document.getElementById("email").value = userData.email || "";
        document.getElementById("name").value = userData.name || "";
        document.getElementById("year").value = userData.year || "";
        document.getElementById("dept").value = userData.dept || "";
        document.getElementById("myNo").value = userData.contactNo || "";
        document.getElementById("parName").value = userData.parName || "";
        document.getElementById("parCont").value = userData.parCont || "";
        document.getElementById("parEmail").value = userData.parEmail || "";
        document.getElementById("building").value = userData.building || "";
        document.getElementById("flat").value = userData.flat || "";
        document.getElementById("doj").value = userData.doj || "";

        // Hide the save button initially
        document.getElementById("saveBtn").style.display = 'none';
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error fetching account details. Please try again.');
    });
});

// Enable editing for all fields except Regs No, Email, and Date of Joining
function enableEditing() {
    const editableFields = ["name", 'year', 'dept', "myNo", "parName", "parCont", "parEmail", "building", "flat"];
    
    editableFields.forEach(fieldId => {
        const inputElement = document.getElementById(fieldId);
        if (inputElement) {
            inputElement.removeAttribute("readonly");
        }
    });

    document.getElementById("saveBtn").style.display = "inline-block";
    document.getElementById("editBtn").style.display = "none";
}

// Save the updated details
function saveBuilding() {
    const updatedData = {
        name: document.getElementById("name").value.trim(),
        year: document.getElementById("year").value.trim(),
        dept: document.getElementById("dept").value.trim(),        
        contactNo: document.getElementById("myNo").value.trim(),
        parName: document.getElementById("parName").value.trim(),
        parCont: document.getElementById("parCont").value.trim(),
        parEmail: document.getElementById("parEmail").value.trim(),
        building: document.getElementById("building").value.trim(),
        flat: document.getElementById("flat").value.trim()
    };

    const token = localStorage.getItem('token');

    // Validate fields before updating
    for (let key in updatedData) {
        if (!updatedData[key]) {
            alert(`Please fill in the ${key} field.`);
            return;
        }
    }

    // Send updated data to the backend
    fetch('http://localhost:3000/myaccount', {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData),
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error updating account information');
        }
        return response.json();
    })
    .then(() => {
        alert('Account details updated successfully!');
        window.location.reload(); // Reload to reflect changes
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error updating account details. Please try again.');
    });
}

// Log out the user
function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}
