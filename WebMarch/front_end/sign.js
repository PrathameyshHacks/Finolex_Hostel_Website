document.addEventListener("DOMContentLoaded", () => {
    // Restrict future dates in the Date of Joining field
    const dojInput = document.getElementById("doj");
    if (dojInput) {
        const today = new Date().toISOString().split("T")[0]; // Get today's date in YYYY-MM-DD format
        dojInput.setAttribute("max", today); // Set max attribute to today's date
    }
});

document.getElementById("userForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    // Get form values
    const name = document.getElementById("studentName").value.trim();
    const regNo = document.getElementById("regNo").value.trim();
    const year = document.getElementById('selYear').value.trim();
    const dept = document.getElementById('dept').value.trim();
    const email = document.getElementById("email").value.trim();
    const contactNo = document.getElementById("contactNo").value.trim();
    const parName = document.getElementById("parName").value.trim();
    const parCont = document.getElementById("parCont").value.trim();
    const parEmail = document.getElementById("parEmail").value.trim();
    const building = document.getElementById("selectBuild").value;
    const flat = document.getElementById("flat").value.trim();
    const doj = document.getElementById("doj").value;
    const password = document.getElementById("password").value;

    // Construct user data object
    const userData = { name, regNo, year, dept, email, contactNo, parName, parCont, parEmail, building, flat, doj, password };

    try {
        const response = await fetch("http://localhost:3000/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            const data = await response.json();
            console.log(data);
            document.getElementById("status").textContent = "User submitted successfully!";
            setTimeout(() => {
                window.location.href = "index.html"; // Redirect to index page
            }, 1500);
        } else {
            const errorData = await response.json();
            console.error("Error:", errorData);
            document.getElementById("status").textContent = `Error: ${errorData.error}`;
        }
    } catch (error) {
        console.error("Error:", error);
        document.getElementById("status").textContent = `Error: ${error.message}`;
    }
});
