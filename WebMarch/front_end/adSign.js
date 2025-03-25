document.getElementById('adForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    const name = document.getElementById('adName').value;
    const regNo = document.getElementById('regNo').value;
    const email = document.getElementById('email').value;
    const contact = document.getElementById('contactNo').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('http://localhost:3000/adSign', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, regNo, email, contact, password })
        });

        if (response.ok) {
            const data = await response.json();
            console.log(data);
            document.getElementById('status').textContent = 'Admin created successfully!';
            alert('Admin created succesfully !')
            setTimeout(() => {
                window.location.href = 'adLog.html';
            }, 1500); // Delay for 1.5 seconds to show the success message
        } else {
            const errorData = await response.json();
            console.error('Error:', errorData);
            document.getElementById('status').textContent = `Error: ${errorData.error}`;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('status').textContent = `Error: ${error.message}`;
    }
    
});
