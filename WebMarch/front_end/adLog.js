document.getElementById('loginForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    const regNo = document.getElementById('logNo').value;
    const password = document.getElementById('logPass').value;

    try {
        const response = await fetch('http://192.168.10.60:3000/adLog', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ regNo, password })
        });

        if (response.ok) {
            const data = await response.json();
            console.log('Login successful, user data:', data);

            // Store user data in localStorage
            localStorage.setItem('token', data.token);
            localStorage.setItem('adName', data.admin.name); // Save user's name
            localStorage.setItem('contactNo', data.admin.contactNo); // Save user's contact number
            localStorage.setItem('regNo', data.admin.regNo); // Save user's registration no

            document.getElementById('loginStatus').textContent = 'Login successful!';
            document.getElementById('loginStatus').style.color = 'green';

            // Redirect to the dashboard or another page
            setTimeout(() => {
                window.location.href = 'adDash.html';
            }, 1500);
        } else {
            let errorData = await response.json();
            console.error('Error:', errorData);
            document.getElementById('loginStatus').textContent = `Error: ${errorData.error}`;
            document.getElementById('loginStatus').style.color = 'red';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('loginStatus').textContent = `Error: ${error.message}`;
        document.getElementById('loginStatus').style.color = 'red';
    }
});
