# Course Selection System

A full-stack web application for course registration and management, developed as a project for CSC3170 Database Systems at CUHK-Shenzhen.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Schema](#database-schema)
- [Installation & Deployment](#installation--deployment)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Contributors](#contributors)

## 🎯 Overview

This Course Selection System is a comprehensive web application that enables students to browse and register for courses, while allowing administrators to manage courses and approve/reject enrollment requests. The system features real-time updates, time conflict detection, and a user-friendly interface.

**Course:** CSC3170 - Database Systems
**Institution:** The Chinese University of Hong Kong, Shenzhen

## ✨ Features

### For Students
- 🔐 **User Authentication**: Secure registration and login system
- 📚 **Course Browsing**: View all available courses with detailed information
- ➕ **Course Enrollment**: Submit course enrollment requests
- ⏰ **Time Conflict Detection**: Automatic detection of schedule conflicts with approved courses
- 📊 **Enrollment Status Tracking**: Monitor request status (pending/approved/rejected)
- 🗑️ **Course Withdrawal**: Drop enrolled or pending courses
- 👤 **Profile Management**: Update personal information and password

### For Administrators
- 🔐 **Admin Authentication**: Secure admin login
- ➕ **Course Management**: Add, edit, and delete courses
- ✅ **Request Approval**: Approve or reject student enrollment requests
- 📈 **Registration Overview**: View enrollment statistics for each course
- 👥 **Student Management**: View students enrolled in specific courses
- 👤 **Profile Management**: Update admin information

### System Features
- 🔄 **Real-time Updates**: Automatic refresh of course status every 5 seconds
- 🚫 **Duplicate Prevention**: Prevents duplicate enrollment requests
- ⚡ **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🎨 **Intuitive UI**: Clean and user-friendly interface

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18.2.0
- **Build Tool**: Vite 4.5.0
- **Routing**: React Router DOM 6.20.1
- **HTTP Client**: Axios 1.6.2
- **Language**: JavaScript (ES6+)
- **Styling**: CSS3

### Backend
- **Language**: Java 17+
- **Server**: Java HTTP Server (com.sun.net.httpserver)
- **Database Driver**: MySQL Connector/J 9.5.0
- **Architecture**: RESTful API

### Database
- **DBMS**: MySQL 8.0+
- **Port**: 3307 (configurable)
- **Schema**: Course_Selection

### Development Tools
- **Version Control**: Git
- **Package Manager**: npm
- **IDE**: Any Java and JavaScript compatible IDE

## 🏗️ System Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│  React Frontend │ ◄─────► │  Java Backend   │ ◄─────► │  MySQL Database │
│  (Port 3000)    │  HTTP   │  (Port 8080)    │  JDBC   │  (Port 3307)    │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

### Request Flow
1. User interacts with React frontend
2. Frontend sends HTTP requests to Java backend via Axios
3. Backend processes requests and queries MySQL database
4. Database returns data to backend
5. Backend sends JSON response to frontend
6. Frontend updates UI with received data

## 💾 Database Schema

### Tables

#### 1. `students`
Stores student account information.

| Column      | Type         | Constraints           | Description        |
|-------------|--------------|-----------------------|--------------------|
| student_id  | VARCHAR(50)  | PRIMARY KEY           | Student ID         |
| username    | VARCHAR(100) | NOT NULL              | Display name       |
| contact     | VARCHAR(100) |                       | Contact info       |
| password    | VARCHAR(100) | NOT NULL              | Password (hashed)  |

#### 2. `admins`
Stores administrator account information.

| Column      | Type         | Constraints           | Description        |
|-------------|--------------|-----------------------|--------------------|
| admin_id    | VARCHAR(50)  | PRIMARY KEY           | Admin ID           |
| username    | VARCHAR(100) | NOT NULL              | Display name       |
| contact     | VARCHAR(100) |                       | Contact info       |
| password    | VARCHAR(100) | NOT NULL              | Password (hashed)  |

#### 3. `courses`
Stores course information.

| Column      | Type         | Constraints           | Description        |
|-------------|--------------|-----------------------|--------------------|
| id          | INT          | PRIMARY KEY           | Internal ID        |
| c_id        | VARCHAR(50)  | UNIQUE, NOT NULL      | Course ID          |
| name        | VARCHAR(200) | NOT NULL              | Course name        |
| credit      | INT          | NOT NULL              | Credit hours       |
| time        | VARCHAR(100) |                       | Schedule           |
| location    | VARCHAR(100) |                       | Classroom          |

#### 4. `course_applications`
Stores enrollment requests and their status.

| Column      | Type         | Constraints           | Description        |
|-------------|--------------|-----------------------|--------------------|
| student_id  | VARCHAR(50)  | FOREIGN KEY           | Student ID         |
| c_id        | VARCHAR(50)  | FOREIGN KEY           | Course ID          |
| status      | VARCHAR(20)  | NOT NULL              | pending/approved/rejected |

**Composite Primary Key**: (student_id, c_id)

### Entity-Relationship Diagram

```
┌──────────────┐         ┌──────────────────────┐         ┌──────────────┐
│   students   │         │ course_applications  │         │   courses    │
├──────────────┤         ├──────────────────────┤         ├──────────────┤
│ student_id PK│◄───────►│ student_id FK        │◄───────►│ c_id PK      │
│ username     │         │ c_id FK              │         │ name         │
│ contact      │         │ status               │         │ credit       │
│ password     │         └──────────────────────┘         │ time         │
└──────────────┘                                          │ location     │
                                                          └──────────────┘
┌──────────────┐
│    admins    │
├──────────────┤
│ admin_id PK  │
│ username     │
│ contact      │
│ password     │
└──────────────┘
```

## 🚀 Installation & Deployment

### Prerequisites

Before you begin, ensure you have the following installed:

- **Java Development Kit (JDK)**: Version 17 or higher
  ```bash
  java -version  # Should show version 17+
  ```

- **Node.js and npm**: Version 16 or higher
  ```bash
  node -v  # Should show version 16+
  npm -v
  ```

- **MySQL Server**: Version 8.0 or higher
  ```bash
  mysql --version
  ```

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd Course_Select
```

### Step 2: Database Setup

1. **Start MySQL Server** (if not already running)

2. **Create Database and Tables**

   Connect to MySQL:
   ```bash
   mysql -u root -p
   ```

   Execute the following SQL commands:
   ```sql
   -- Create database
   CREATE DATABASE IF NOT EXISTS Course_Selection;
   USE Course_Selection;

   -- Create students table
   CREATE TABLE students (
       student_id VARCHAR(50) PRIMARY KEY,
       username VARCHAR(100) NOT NULL,
       contact VARCHAR(100),
       password VARCHAR(100) NOT NULL
   );

   -- Create admins table
   CREATE TABLE admins (
       admin_id VARCHAR(50) PRIMARY KEY,
       username VARCHAR(100) NOT NULL,
       contact VARCHAR(100),
       password VARCHAR(100) NOT NULL
   );

   -- Create courses table
   CREATE TABLE courses (
       id INT PRIMARY KEY,
       c_id VARCHAR(50) UNIQUE NOT NULL,
       name VARCHAR(200) NOT NULL,
       credit INT NOT NULL,
       time VARCHAR(100),
       location VARCHAR(100)
   );

   -- Create course_applications table
   CREATE TABLE course_applications (
       student_id VARCHAR(50),
       c_id VARCHAR(50),
       status VARCHAR(20) NOT NULL,
       PRIMARY KEY (student_id, c_id),
       FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
       FOREIGN KEY (c_id) REFERENCES courses(c_id) ON DELETE CASCADE
   );

   -- Insert sample admin account
   INSERT INTO admins (admin_id, username, contact, password)
   VALUES ('admin', 'Administrator', 'admin@example.com', 'admin123');

   -- Insert sample courses
   INSERT INTO courses (id, c_id, name, credit, time, location) VALUES
   (1, 'CSC3170', 'Database Systems', 3, 'Mon 10:00-12:00', 'TB101'),
   (2, 'CSC3100', 'Data Structures', 3, 'Wed 14:00-16:00', 'TB102'),
   (3, 'CSC3050', 'Computer Architecture', 3, 'Fri 10:00-12:00', 'TB103');
   ```

3. **Configure Database Connection**

   Edit `backend/config.properties`:
   ```properties
   db.url=jdbc:mysql://localhost:3307/Course_Selection?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
   db.user=root
   db.password=your_mysql_password
   frontend.port=8080
   ```

   **Note**: Adjust the port (3307) and password according to your MySQL configuration.

### Step 3: Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Compile Java backend**
   ```bash
   javac -cp "mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend.java
   ```

3. **Start backend server**
   ```bash
   # On macOS/Linux
   ./run.sh

   # On Windows
   run.bat
   ```

   **Expected output:**
   ```
   Configuration file loaded successfully from config.properties file.
   Database URL: jdbc:mysql://localhost:3307/Course_Selection?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
   Database configuration loaded successfully.
   Server started on port 8080
   Server is running...
   ```

### Step 4: Frontend Setup

1. **Open a new terminal** and navigate to frontend directory
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

   **Expected output:**
   ```
   VITE v4.5.0  ready in XXX ms

   ➜  Local:   http://localhost:3000/
   ➜  Network: use --host to expose
   ```

### Step 5: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

### Quick Start Script (Optional)

For convenience, you can use the provided startup script:

```bash
# On macOS/Linux
./start-all.sh

# On Windows
start-all.bat
```

## 📖 Usage Guide

### For Students

1. **Registration**
   - Click "Student" on the role selection page
   - Click "Sign up here" on the login page
   - Fill in student ID, username, contact, and password
   - Click "Register"

2. **Login**
   - Enter your student ID and password
   - Click "Login"

3. **Browse Courses**
   - Click "All courses" from the main menu
   - View course details including ID, name, credits, time, and location

4. **Enroll in a Course**
   - Click "Add" button next to the desired course
   - System will check for time conflicts with approved courses
   - If no conflict, request will be submitted as "pending"
   - Wait for administrator approval

5. **View Enrolled Courses**
   - Click "Selected courses" from the main menu
   - View all courses with their status:
     - **Pending**: Waiting for approval
     - **Enrolled**: Approved by administrator
     - **Rejected**: Rejected by administrator

6. **Drop a Course**
   - Go to "Selected courses"
   - Click "Drop" or "Cancel" button next to the course
   - Confirm the action

7. **Update Profile**
   - Click "Edit account information"
   - Update username, contact, or password
   - Click "Save"

### For Administrators

1. **Login**
   - Click "Administrator" on the role selection page
   - Enter admin ID and password
   - Click "Login"

2. **Manage Courses**
   - Click "Manage Courses" from the main menu
   - **Add Course**: Click "Add Course", fill in details, submit
   - **Edit Course**: Click "Edit" next to a course, modify details, save
   - **Delete Course**: Click "Delete" next to a course, confirm

3. **Approve/Reject Requests**
   - Click "Manage Student Requests"
   - View all pending enrollment requests
   - Click "Approve" to accept or "Reject" to decline
   - Requests update in real-time

4. **View Registration Status**
   - Click "View Registration Status"
   - See all courses with enrollment counts
   - Click "View Details" to see enrolled students

5. **Update Profile**
   - Click "Edit account information"
   - Update username, contact, or password
   - Click "Save"

## 📡 API Documentation

### Base URL
```
http://localhost:8080/api/v1
```

### Authentication Endpoints

#### Student Signup
```http
POST /signup
Content-Type: application/json

{
  "student_id": "string",
  "username": "string",
  "contact": "string",
  "password": "string"
}
```

#### Student Login
```http
POST /student_login
Content-Type: application/json

{
  "student_id": "string",
  "password": "string"
}
```

#### Admin Login
```http
POST /admin_login
Content-Type: application/json

{
  "admin_id": "string",
  "password": "string"
}
```

### Course Endpoints

#### Get All Courses
```http
GET /courses
```

#### Add Course
```http
POST /addCourse
Content-Type: application/json

{
  "id": number,
  "c_id": "string",
  "name": "string",
  "credit": number,
  "time": "string",
  "location": "string"
}
```

#### Edit Course
```http
POST /editCourse
Content-Type: application/json

{
  "id": number,
  "c_id": "string",
  "name": "string",
  "credit": number,
  "time": "string",
  "location": "string"
}
```

#### Delete Course
```http
DELETE /deleteCourse?c_id={course_id}
```

### Enrollment Endpoints

#### Add Enrollment Request
```http
POST /addRequest
Content-Type: application/json

{
  "student_id": "string",
  "c_id": "string"
}
```

**Note**: This endpoint includes automatic time conflict detection.

#### Approve Request
```http
POST /approveRequest
Content-Type: application/json

{
  "student_id": "string",
  "c_id": "string"
}
```

#### Reject Request
```http
POST /rejectRequest
Content-Type: application/json

{
  "student_id": "string",
  "c_id": "string"
}
```

#### Drop Course
```http
POST /dropCourse
Content-Type: application/json

{
  "student_id": "string",
  "c_id": "string"
}
```

### Student Endpoints

#### Get Student Courses
```http
GET /getStudentCourses?student_id={student_id}
```

#### Update Student
```http
POST /updateStudent
Content-Type: application/json

{
  "student_id": "string",
  "username": "string",
  "contact": "string",
  "password": "string"
}
```

### Admin Endpoints

#### Update Admin
```http
POST /updateAdmin
Content-Type: application/json

{
  "admin_id": "string",
  "username": "string",
  "contact": "string",
  "password": "string"
}
```

#### Get Pending Requests
```http
GET /getPendingRequests
```

#### Get Students in Course
```http
GET /getStudentInSelectedCourse?course_id={course_id}
```

## 📁 Project Structure

```
Course_Select/
├── backend/
│   ├── java_backend.java              # Main backend application
│   ├── java_backend.class             # Compiled Java class
│   ├── java_backend$Student.class     # Student entity class
│   ├── java_backend$Admin.class       # Admin entity class
│   ├── java_backend$Course.class      # Course entity class
│   ├── java_backend$TimeSlot.class    # TimeSlot helper class
│   ├── config.properties              # Database configuration
│   ├── mysql-connector-j-9.5.0/       # MySQL JDBC driver
│   │   └── mysql-connector-j-9.5.0.jar
│   ├── run.sh                         # Backend startup script (Unix)
│   ├── run.bat                        # Backend startup script (Windows)
│   └── setup.sh                       # Setup script
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                    # Main React component
│   │   ├── api.js                     # API service layer
│   │   ├── App.css                    # Application styles
│   │   └── main.jsx                   # React entry point
│   ├── public/                        # Static assets
│   ├── index.html                     # HTML template
│   ├── package.json                   # npm dependencies
│   ├── package-lock.json              # npm lock file
│   ├── vite.config.js                 # Vite configuration
│   └── node_modules/                  # npm packages
│
├── README.md                          # This file
├── QUICK_START.md                     # Quick start guide
├── TIME_CONFLICT_DETECTION.md         # Time conflict feature docs
├── start-all.sh                       # Combined startup script (Unix)
├── start-all.bat                      # Combined startup script (Windows)
└── .gitignore                         # Git ignore rules
```

## 🔧 Configuration

### Backend Configuration (`backend/config.properties`)

```properties
# Database connection
db.url=jdbc:mysql://localhost:3307/Course_Selection?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
db.user=root
db.password=your_password

# Server port
frontend.port=8080
```

### Frontend Configuration (`frontend/vite.config.js`)

```javascript
export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      '/api/v1': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
```

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   - **Error**: `Address already in use: bind`
   - **Solution**: Change the port in `config.properties` or kill the process using the port

2. **Database Connection Failed**
   - **Error**: `Communications link failure`
   - **Solution**:
     - Ensure MySQL is running
     - Check database credentials in `config.properties`
     - Verify database exists: `SHOW DATABASES;`

3. **CORS Error**
   - **Error**: `Access-Control-Allow-Origin`
   - **Solution**: Ensure backend is running and proxy is configured in `vite.config.js`

4. **Frontend Build Errors**
   - **Error**: `Module not found`
   - **Solution**: Delete `node_modules` and run `npm install` again

5. **Time Conflict Detection Not Working**
   - **Solution**: Ensure course time format follows: `Day HH:MM-HH:MM` (e.g., `Mon 10:00-12:00`)

## 🎓 Learning Outcomes

This project demonstrates:

- **Database Design**: Normalized relational database schema with proper constraints
- **SQL Operations**: CRUD operations, joins, transactions
- **Backend Development**: RESTful API design, request handling, business logic
- **Frontend Development**: React components, state management, API integration
- **Full-Stack Integration**: Client-server communication, data flow
- **Software Engineering**: Project structure, version control, documentation

## 👥 Contributors

- **Developer**: [Your Name]
- **Course**: CSC3170 - Database Systems
- **Institution**: The Chinese University of Hong Kong, Shenzhen
- **Semester**: [Your Semester]

## 📄 License

This project is developed for educational purposes as part of CSC3170 course requirements.

## 🙏 Acknowledgments

- Course instructor and TAs for guidance
- MySQL and Java communities for excellent documentation
- React and Vite teams for powerful development tools

---

**For detailed deployment instructions, see [QUICK_START.md](QUICK_START.md)**

**For time conflict detection feature details, see [TIME_CONFLICT_DETECTION.md](TIME_CONFLICT_DETECTION.md)**
