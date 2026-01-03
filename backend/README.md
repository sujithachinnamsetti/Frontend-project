# Student Course Registration System - Backend

A complete RESTful API backend for the Student Course Registration System built with Node.js, Express, and MongoDB.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Student, Teacher, Admin)
  - Secure password hashing with bcrypt
  - Unique ID generation (10-digit for students, 5-digit for faculty)

- **Course Management**
  - Create, read, update, delete courses
  - Automatic timetable generation
  - Filter by year, semester, and type
  - Support for Regular, Supplementary, and Certification courses

- **Attendance System**
  - Mark attendance (Present, Absent, Late)
  - View attendance by student or course
  - Attendance statistics and percentage calculation
  - Teacher and admin can mark attendance

- **Student Management**
  - Student registration and profile management
  - Course access permissions
  - Admin can manage student access to different course types

- **Fee Payment System**
  - Record fee payments
  - Multiple fee types (Tuition, Exam, Transport, etc.)
  - Transaction tracking
  - Payment history for students

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/student_course_registration
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=7d
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running on your system
   mongod
   ```

5. **Run the server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (Protected)

### Courses
- `GET /api/courses` - Get all courses (Protected)
- `GET /api/courses/:id` - Get single course (Protected)
- `POST /api/courses` - Create course (Admin only)
- `PUT /api/courses/:id` - Update course (Admin only)
- `DELETE /api/courses/:id` - Delete course (Admin only)

### Attendance
- `GET /api/attendance` - Get attendance records (Protected)
- `POST /api/attendance` - Mark attendance (Teacher/Admin)
- `GET /api/attendance/student/:studentId` - Get student attendance (Protected)
- `GET /api/attendance/course/:courseId` - Get course attendance (Protected)
- `GET /api/attendance/statistics/:studentId/:courseId` - Get statistics (Protected)

### Students
- `GET /api/students` - Get all students (Admin only)
- `GET /api/students/:id` - Get single student (Protected)
- `PUT /api/students/:id` - Update student (Admin only)
- `DELETE /api/students/:id` - Delete student (Admin only)

### Fee Payments
- `GET /api/fees` - Get all payments (Protected)
- `GET /api/fees/student/:studentId` - Get student payments (Protected)
- `POST /api/fees` - Create payment (Protected)
- `GET /api/fees/:id` - Get single payment (Protected)
- `DELETE /api/fees/:id` - Delete payment (Admin only)

### Course Access
- `GET /api/access` - Get all access permissions (Admin only)
- `GET /api/access/:studentId` - Get student access (Protected)
- `POST /api/access` - Create/Update access (Admin only)
- `PUT /api/access/:studentId` - Update access (Admin only)
- `DELETE /api/access/:studentId` - Delete access (Admin only)

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Default Credentials
- **Admin**: username: `admin123`, password: `admin123`
- **Student**: username: `student123`, password: `pass123`
- **Teacher**: username: `teacher123`, password: `teach123`

## 📊 Database Models

### User
- id (unique 10-digit for students, 5-digit for teachers)
- name
- email
- password (hashed)
- role (student, teacher, admin)
- isActive
- timestamps

### Course
- courseName
- courseCode (unique)
- credits
- instructor
- year
- semester
- type (Regular, Supplementary, Certification)
- timetable (day, time)
- isActive
- timestamps

### Attendance
- courseId (ref: Course)
- studentId
- date
- status (Present, Absent, Late)
- markedBy
- timestamps

### CourseAccess
- studentId (unique)
- studentName
- regularCourses (boolean)
- supplementaryCourses (boolean)
- certificationCourses (boolean)
- timestamps

### FeePayment
- studentId
- studentName
- feeType
- amount
- academicYear
- semester
- paymentDate
- status
- transactionId (auto-generated)
- timestamps

## 🛡️ Security Features

- Helmet.js for HTTP headers security
- Rate limiting to prevent abuse
- CORS configuration
- Password hashing with bcrypt
- JWT token authentication
- Input validation with express-validator
- Role-based access control

## 🧪 Testing

Test the API using tools like:
- Postman
- Insomnia
- cURL
- Thunder Client (VS Code extension)

## 📝 Notes

- The server runs on port 5000 by default
- MongoDB must be running before starting the server
- Change JWT_SECRET in production
- Update CORS_ORIGIN to match your frontend URL

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

ISC
