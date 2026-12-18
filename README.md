# STEPONE

**A full-stack banking management system prototype built with Node.js, Express, MySQL, Docker and AWS.**

STEPONE is a banking management system that allows employees to manage clients, accounts and financial operations through a web interface and a layered backend architecture.

🌐 **Live Demo:** https://stepone.realvegaint.com

---

## Features

- Employee authentication
- Client registration and search
- Account management
- Deposits and withdrawals
- Transfers between accounts
- Transaction history
- Input validation and error handling
- Secure password hashing with BCrypt
- Database transactions using commit and rollback
- Automated welcome emails
- Responsive interface

---

## Tech Stack

**Backend:** Node.js, Express.js, JavaScript  
**Database:** MySQL, mysql2/promise  
**Frontend:** HTML, CSS, JavaScript  
**Security:** BCrypt, environment variables  
**Infrastructure:** Docker, Docker Compose, AWS EC2, Cloudflare Tunnel  
**Tools:** Git, GitHub, VS Code

---

## Architecture

```text
Browser
   ↓
Frontend
   ↓
REST API
   ↓
Service Layer
   ↓
Repository Layer
   ↓
MySQL
```

STEPONE follows a layered architecture to separate the interface, business logic and database operations.

---

## Running Locally

Clone the repository:

```bash
git clone https://github.com/tthevegaa/STEPONE.git
cd STEPONE
```

Create a `.env` file with the required database and email configuration.

Then run:

```bash
docker compose up -d --build
```

---

## What I Learned

This project helped me gain hands-on experience with:

- REST API development
- Relational databases
- Database transactions
- Layered architecture
- Authentication and security
- Docker
- AWS deployment
- Production debugging
- Git and GitHub

---

## Disclaimer

STEPONE is an educational banking management prototype and is not intended for real financial operations.

---

## Author

**César Vega Pérez**  
Software Engineering Student · Backend Development

GitHub: [@tthevegaa](https://github.com/tthevegaa)

---

## VEGA Industries

STEPONE is the first software prototype developed under **VEGA Industries**.

> Building software with purpose.
