# Course Selection System
## Shen Xiaodan - 123090487
A full-stack web application for course registration and management, developed as a project for CSC3170 Database Systems at CUHK-Shenzhen.

## Overview

This Course Selection System is a comprehensive web application that enables students to browse and register for courses, while allowing administrators to manage courses and approve/reject enrollment requests. The system features real-time updates, time conflict detection, and a user-friendly interface.

**Course:** CSC3170 - Database Systems
**Institution:** The Chinese University of Hong Kong, Shenzhen

## Features

### For Students
-  **User functions**: Secure registration and login system
-  **Course Browsing**: View all available courses with detailed information
-  **Course Enrollment**: Submit course enrollment requests
-  **Time Conflict Detection**: Automatic detection of schedule conflicts with approved courses
-  **Enrollment Status Tracking**: Monitor request status (pending/approved/rejected)
-  **Course Withdrawal**: Drop enrolled or pending courses
-  **Profile Management**: Update personal information and password

### For Administrators
-  **Admin Authentication**: Secure admin login
-  **Course Management**: Add, edit, and delete courses
-  **Request Approval**: Approve or reject student enrollment requests
-  **Registration Overview**: View enrollment statistics for each course
-  **Student Management**: View students enrolled in specific courses
-  **Profile Management**: Update admin information

### System Features
-  **Real-time Updates**: Automatic refresh of course status every 5 seconds
-  **Duplicate Prevention**: Prevents duplicate enrollment requests
-  **Responsive Design**: Works seamlessly on desktop and mobile devices
-  **Friendly UI**: Clean and user-friendly interface

## Technology Stack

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

##  System Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│  React Frontend │ ◄─────► │  Java Backend   │ ◄─────► │  MySQL Database │
│  (Port 3000)    │  HTTP   │  (Port 8080)    │  JDBC   │  (Port 3307)    │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```


##  Installation & Deployment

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

### Step 1: Download the Code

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
       password VARCHAR(100) NOT NULL,
       role VARCHAR(20) DEFAULT 'student'
   );

   -- Create admins table
   CREATE TABLE admins (
       admin_id VARCHAR(50) PRIMARY KEY,
       username VARCHAR(100) NOT NULL,
       contact VARCHAR(100),
       password VARCHAR(100) NOT NULL,
       role VARCHAR(20) DEFAULT 'admin'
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
       application_id INT AUTO_INCREMENT PRIMARY KEY,
       student_id VARCHAR(50),
       c_id VARCHAR(50),
       status VARCHAR(20) NOT NULL,
       apply_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       admin_id VARCHAR(50),
       FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
       FOREIGN KEY (c_id) REFERENCES courses(c_id) ON DELETE CASCADE,
       FOREIGN KEY (admin_id) REFERENCES admins(admin_id) ON DELETE SET NULL,
       UNIQUE KEY unique_student_course (student_id, c_id)
   );

   -- Insert sample admin account
   INSERT INTO admins (admin_id, username, contact, password, role)
   VALUES ('admin', 'Administrator', 'admin@example.com', 'admin123', 'admin');

   -- Insert sample student account
   INSERT INTO students (student_id, username, contact, password, role)
   VALUES ('student001', 'John Doe', 'john@example.com', 'student123', 'student');

   -- Insert sample courses
   INSERT INTO courses (id, c_id, name, credit, time, location) VALUES
   (1, 'CSC3170', 'Database Systems', 3, 'Mon 10:00-12:00', 'TB101'),
   (2, 'CSC3100', 'Data Structures', 3, 'Wed 14:00-16:00', 'TB102'),
   (3, 'CSC3050', 'Computer Architecture', 3, 'Fri 10:00-12:00', 'TB103');
   ```

3. **Configure Database Connection**

   Edit the `backend/config.properties` file and ensure the following configuration is correct:
   ```properties
   db.url=jdbc:mysql://localhost:3307/Course_Selection?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
   db.user=root
   db.password=your_mysql_password
   frontend.port=8080
   ```

   **Important Notes**: 
   - Adjust the port according to your MySQL configuration (default 3307)
   - Change the database password to your actual MySQL password
   - Ensure MySQL service is running and can be connected

### Step 3: Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Compile Java backend**
   
   compile using command line:
   ```bash
   javac -cp "mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend.java
   ```

3. **Run Java Backend**
   ```bash
   java -cp ".:mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend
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

### Default Login Information

**Administrator Account:**
- User ID: `admin`
- Password: `admin123`

**Student Account:**
- User ID: `student001`
- Password: `student123`

### Project Deployment Instructions

1. **Ensure all services are running**:
   - MySQL database service (port 3307)
   - Java backend service (port 8080)
   - React frontend service (port 3000)

2. **Database Table Description**:
   - `students`: Student information table, role defaults to 'student'
   - `admins`: Administrator information table, role defaults to 'admin'
   - `courses`: Course information table
   - `course_applications`: Course application table with applicationid as primary key, including application time (apply_time) and processing admin ID (admin_id) fields

### Quick Start Script

For convenience, you can use the provided startup script:

```bash
# On macOS/Linux
./start-all.sh

# On Windows
start-all.bat
```