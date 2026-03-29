# 🔐 Passwordless Campus Authentication System

## 👩‍💻 Team

* Shraddha H S
* Nandan A Naik
* Sathyapriya Rao

---

## 🚀 Project Overview

This project presents a **modern passwordless authentication system** designed for a campus environment.
It eliminates traditional passwords by using **device-based authentication (biometric simulation)** with a secure **OTP fallback mechanism**.

The system acts as a centralized **Identity Provider (IdP)** for students and administrators.

---

## ✨ Key Features

* 🔐 **Passwordless Login (Biometric Simulation)**
* 📱 **OTP-based Fallback Authentication**
* 💻 **Device Registration & Management**
* 📊 **Admin Dashboard with Audit Logs**
* ⚡ **Fast and Responsive UI**
* 🔄 **JWT-based Session Management**

---

## 🛠️ Tech Stack

### Frontend

* React (Vite)
* Tailwind CSS
* shadcn/ui

### Backend

* Node.js (Express)

### Authentication

* JWT Tokens
* Mock WebAuthn (Biometric Simulation)

### Database

* PostgreSQL (Conceptual / Mock Implementation)

---

## 🧩 System Architecture

* User initiates login using Student ID
* System generates authentication challenge
* Biometric (simulated) verification OR OTP fallback
* JWT issued upon successful authentication
* Admin panel logs all authentication events

---

## 📂 Project Structure

```
artifacts/
  └── api-server/        # Backend (Node.js)
      ├── src/
      ├── dist/
      └── package.json

lib/                     # Frontend logic
scripts/                 # Utility scripts
attached_assets/         # Static assets
```

---

## ⚙️ How to Run Locally

### 🔹 Backend

```bash
cd artifacts/api-server
npm install
node dist/index.mjs
```

### 🔹 Frontend

```bash
npm install
npm run dev
```

---

## 🎥 Demo Video

👉 https://drive.google.com/file/d/1AWHRpz5jXj7Ty5PpPYt0l-v7ZQNS9Oy0/view?usp=sharing

---

## 🌐 GitHub Repository

👉 https://github.com/campus-auth-team/campus-auth-system

---

## 💡 Future Enhancements

* Real WebAuthn (FIDO2) integration
* Multi-device sync across platforms
* Role-based access control enhancements
* Production-ready database integration

---

## 🏁 Conclusion

This project demonstrates a **secure, scalable, and user-friendly authentication system** aligned with modern cybersecurity practices, eliminating the risks associated with traditional passwords.

---

⭐ If you found this project interesting, feel free to star the repository!
