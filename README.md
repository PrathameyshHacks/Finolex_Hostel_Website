# 🏠 Hostel Management System

A full-stack web application developed to modernize and automate college hostel operations such as outing requests, complaint registration, and student data management. This system promotes paperless workflows, improves communication with students and parents, and enhances administrative efficiency for hostel wardens.

---

## 🚀 Live Demo

🌐 [Visit Deployed App](https://famt-hostel-1.onrender.com/)

---

## 📁 Project Structure

```text
📦Hostel Management System
├── .vscode/
├── front_end/
│   ├── *.html, *.css, *.js (Student & Admin Panels, Forms, Dashboards)
├── my-backend/
│   ├── models/             # MongoDB Schemas
│   ├── routes/             # Express Routes
│   └── controllers/        # Logic & APIs
```

---

## 🔑 Features

### 🧑‍🎓 Student Panel

- Submit outing requests with auto email notifications to parents
- Register complaints (hostel/mess) with real-time status updates
- View profile and parent details securely

### 🧑‍🏫 Admin Panel (Warden)

- View, approve, or reject student requests
- Auto email responses to students and parents
- Download records in Excel for audits
- Real-time complaint tracking
- Search & manage student records

---

## 🛠️ Tech Stack

| Layer      | Technologies            |
| ---------- | ----------------------- |
| Frontend   | HTML, CSS, JavaScript   |
| Backend    | Node.js, Express.js     |
| Database   | MongoDB Atlas           |
| Auth       | Bcrypt, JWT             |
| Emails     | Nodemailer (Gmail SMTP) |
| Hosting    | Render.com              |
| Versioning | Git & GitHub            |

---

## 🔐 Security Highlights

- **Hashed Passwords:** Stored using `bcrypt` with salting
- **Token Auth:** JWT-based stateless login sessions
- **Protected Routes:** Access control for admin and student dashboards

---

## 📥 Installation Guide

```bash
# Clone the repository
git clone https://github.com/prathameyshacharekar/Famt_Hostel.git
cd hostel-management-system

# Install dependencies
npm install

# Setup environment variables
touch .env
```

Add your `.env` file:

```
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
```

```bash
# Start the server
npm start
```

## 🙌 Collaborators & Contributors

This project was built collaboratively by a passionate team of developers and committee members:

- 👤 **Prathamesh Arlekar**  
  Role: Full Stack Developer
  [GitHub](https://github.com/prathameyshacharekar)

- 👤 **Mayur Garje**  
  Role: Design & Logic
  [GitHub](https://github.com/GARJE-01) | [LinkedIn](https://www.linkedin.com/in/mayurgarjeofficial/)

---

## 📈 Future Enhancements

- Mobile app integration (React Native / Flutter)
- Biometric authentication for gate entries
- SMS notification support (e.g., Twilio)
- Analytics dashboard for hostel insights

---

## 📝 License

This project is licensed under the [MIT License](LICENSE).

---

## 💡 Real-World Value

This system was built after close collaboration with hostel wardens to digitize their manual processes. It addresses real administrative pain points, reduces paperwork, and strengthens communication between hostels, students, and parents. A strong use case for Smart Campus and tech competitions.

---
