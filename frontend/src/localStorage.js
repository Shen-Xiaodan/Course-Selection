/**
 * Local Storage Manager for Course Selection System
 * Replaces backend database with browser localStorage
 */

// Initialize default data
const initializeData = () => {
  if (!localStorage.getItem('students')) {
    localStorage.setItem('students', JSON.stringify([]));
  }
  if (!localStorage.getItem('admins')) {
    // Default admin account: admin / admin123
    localStorage.setItem('admins', JSON.stringify([
      {
        admin_id: 'admin',
        username: 'Administrator',
        contact: 'admin@cuhk.edu.cn',
        password: 'admin123',
        role: 'admin'
      }
    ]));
  }
  if (!localStorage.getItem('courses')) {
    // Sample courses
    localStorage.setItem('courses', JSON.stringify([
      {
        id: 1,
        c_id: 'CSC3170',
        name: 'Database Systems',
        credit: 3,
        time: 'Mon 14:00-16:00, Wed 14:00-16:00',
        location: 'TB101'
      },
      {
        id: 2,
        c_id: 'CSC3150',
        name: 'Operating Systems',
        credit: 3,
        time: 'Tue 10:00-12:00, Thu 10:00-12:00',
        location: 'TB102'
      },
      {
        id: 3,
        c_id: 'CSC3100',
        name: 'Data Structures',
        credit: 3,
        time: 'Mon 10:00-12:00, Wed 10:00-12:00',
        location: 'TB103'
      },
      {
        id: 4,
        c_id: 'MAT2040',
        name: 'Linear Algebra',
        credit: 3,
        time: 'Tue 14:00-16:00, Thu 14:00-16:00',
        location: 'LHC101'
      },
      {
        id: 5,
        c_id: 'STA2001',
        name: 'Probability and Statistics',
        credit: 3,
        time: 'Fri 14:00-17:00',
        location: 'LHC102'
      }
    ]));
  }
  if (!localStorage.getItem('course_applications')) {
    localStorage.setItem('course_applications', JSON.stringify([]));
  }
};

// Initialize on load
initializeData();

// Students API
export const studentSignup = (studentData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const students = JSON.parse(localStorage.getItem('students') || '[]');
      
      // Check if student ID already exists
      if (students.find(s => s.student_id === studentData.student_id)) {
        reject({ 
          response: { 
            data: { 
              error: 'Student ID already exists' 
            } 
          } 
        });
        return;
      }
      
      const newStudent = {
        ...studentData,
        role: 'student',
        selected: []
      };
      
      students.push(newStudent);
      localStorage.setItem('students', JSON.stringify(students));
      
      resolve({ 
        data: { 
          message: 'Signup successful', 
          data: newStudent 
        } 
      });
    }, 300);
  });
};

export const studentLogin = (studentData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const students = JSON.parse(localStorage.getItem('students') || '[]');
      const student = students.find(
        s => s.student_id === studentData.student_id && s.password === studentData.password
      );
      
      if (student) {
        resolve({ 
          data: { 
            message: 'Login successful', 
            data: student 
          } 
        });
      } else {
        reject({ 
          response: { 
            data: { 
              error: 'Invalid student ID or password' 
            } 
          } 
        });
      }
    }, 300);
  });
};

export const updateStudent = (studentData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const students = JSON.parse(localStorage.getItem('students') || '[]');
      const index = students.findIndex(s => s.student_id === studentData.student_id);
      
      if (index !== -1) {
        students[index] = { ...students[index], ...studentData };
        localStorage.setItem('students', JSON.stringify(students));
      }
      
      resolve({ data: { message: 'Update successful' } });
    }, 300);
  });
};

// Admin API
export const adminLogin = (adminData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const admins = JSON.parse(localStorage.getItem('admins') || '[]');
      const admin = admins.find(
        a => a.admin_id === adminData.admin_id && a.password === adminData.password
      );
      
      if (admin) {
        resolve({ 
          data: { 
            message: 'Login successful', 
            data: admin 
          } 
        });
      } else {
        reject({ 
          response: { 
            data: { 
              error: 'Invalid admin ID or password' 
            } 
          } 
        });
      }
    }, 300);
  });
};

export const updateAdmin = (adminData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const admins = JSON.parse(localStorage.getItem('admins') || '[]');
      const index = admins.findIndex(a => a.admin_id === adminData.admin_id);
      
      if (index !== -1) {
        admins[index] = { ...admins[index], ...adminData };
        localStorage.setItem('admins', JSON.stringify(admins));
      }
      
      resolve({ data: { message: 'Update successful' } });
    }, 300);
  });
};

// Course API
export const getAllCourses = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      resolve({ data: courses });
    }, 200);
  });
};

export const addCourse = (courseData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      const newId = courses.length > 0 ? Math.max(...courses.map(c => c.id)) + 1 : 1;
      const newCourse = { ...courseData, id: newId };
      
      courses.push(newCourse);
      localStorage.setItem('courses', JSON.stringify(courses));
      
      resolve({ data: newCourse });
    }, 300);
  });
};

export const editCourse = (courseData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      const index = courses.findIndex(c => c.id === courseData.id);
      
      if (index !== -1) {
        courses[index] = courseData;
        localStorage.setItem('courses', JSON.stringify(courses));
      }
      
      resolve({ data: courseData });
    }, 300);
  });
};

export const deleteCourse = (courseId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      const filtered = courses.filter(c => c.c_id !== courseId);
      localStorage.setItem('courses', JSON.stringify(filtered));
      
      // Also delete related applications
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      const filteredApps = applications.filter(a => a.c_id !== courseId);
      localStorage.setItem('course_applications', JSON.stringify(filteredApps));
      
      resolve({ data: { message: 'Course deleted' } });
    }, 300);
  });
};

// Course Application API
export const addRequest = (studentId, cId) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      
      // Check if request already exists
      const existing = applications.find(
        a => a.student_id === studentId && a.c_id === cId
      );
      
      if (existing && (existing.status === 'pending' || existing.status === 'approved')) {
        reject({ 
          response: { 
            data: { 
              error: 'Request already exists' 
            } 
          } 
        });
        return;
      }
      
      // Check time conflict
      const newCourse = courses.find(c => c.c_id === cId);
      const approvedApps = applications.filter(
        a => a.student_id === studentId && a.status === 'approved'
      );
      
      for (const app of approvedApps) {
        const existingCourse = courses.find(c => c.c_id === app.c_id);
        if (hasTimeConflict(newCourse?.time, existingCourse?.time)) {
          reject({ 
            response: { 
              data: { 
                error: `Time conflict with course: ${existingCourse.name}` 
              } 
            } 
          });
          return;
        }
      }
      
      if (existing && existing.status === 'rejected') {
        // Update status to pending
        existing.status = 'pending';
        localStorage.setItem('course_applications', JSON.stringify(applications));
      } else {
        // Add new request
        applications.push({
          student_id: studentId,
          c_id: cId,
          status: 'pending'
        });
        localStorage.setItem('course_applications', JSON.stringify(applications));
      }
      
      resolve({ data: { message: 'Request submitted' } });
    }, 300);
  });
};

export const approveRequest = (studentId, cId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      const app = applications.find(
        a => a.student_id === studentId && a.c_id === cId
      );
      
      if (app) {
        app.status = 'approved';
        localStorage.setItem('course_applications', JSON.stringify(applications));
      }
      
      resolve({ data: { message: 'Request approved' } });
    }, 300);
  });
};

export const rejectRequest = (studentId, cId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      const app = applications.find(
        a => a.student_id === studentId && a.c_id === cId
      );
      
      if (app) {
        app.status = 'rejected';
        localStorage.setItem('course_applications', JSON.stringify(applications));
      }
      
      resolve({ data: { message: 'Request rejected' } });
    }, 300);
  });
};

export const dropCourse = (studentId, cId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      const filtered = applications.filter(
        a => !(a.student_id === studentId && a.c_id === cId)
      );
      localStorage.setItem('course_applications', JSON.stringify(filtered));
      
      resolve({ data: { message: 'Course dropped' } });
    }, 300);
  });
};

export const getStudentCourses = (studentId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      
      const coursesWithStatus = courses.map(course => {
        const app = applications.find(
          a => a.student_id === studentId && a.c_id === course.c_id
        );
        return {
          ...course,
          status: app ? app.status : null
        };
      });
      
      resolve({ data: coursesWithStatus });
    }, 200);
  });
};

export const getPendingRequests = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      const students = JSON.parse(localStorage.getItem('students') || '[]');
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      
      const pendingRequests = applications
        .filter(a => a.status === 'pending')
        .map(app => {
          const student = students.find(s => s.student_id === app.student_id);
          const course = courses.find(c => c.c_id === app.c_id);
          return {
            student_id: app.student_id,
            student_name: student?.username || 'Unknown',
            c_id: app.c_id,
            course_name: course?.name || 'Unknown',
            status: app.status
          };
        });
      
      resolve({ data: pendingRequests });
    }, 200);
  });
};

export const getStudentInSelectedCourse = (courseId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const courses = JSON.parse(localStorage.getItem('courses') || '[]');
      const applications = JSON.parse(localStorage.getItem('course_applications') || '[]');
      const students = JSON.parse(localStorage.getItem('students') || '[]');
      
      const course = courses.find(c => c.id === parseInt(courseId));
      if (!course) {
        resolve({ data: [] });
        return;
      }
      
      const enrolledStudents = applications
        .filter(a => a.c_id === course.c_id && a.status === 'approved')
        .map(app => students.find(s => s.student_id === app.student_id))
        .filter(s => s !== undefined);
      
      resolve({ data: enrolledStudents });
    }, 200);
  });
};

// Helper function to check time conflict
function hasTimeConflict(time1, time2) {
  if (!time1 || !time2) return false;
  
  const parseTimeSlots = (timeStr) => {
    const slots = [];
    const segments = timeStr.split(',');
    
    for (const segment of segments) {
      const match = segment.trim().match(/(\w+)\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
      if (match) {
        const [_, day, start, end] = match;
        slots.push({
          day: day.toLowerCase().substring(0, 3),
          start: timeToMinutes(start),
          end: timeToMinutes(end)
        });
      }
    }
    return slots;
  };
  
  const timeToMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  const slots1 = parseTimeSlots(time1);
  const slots2 = parseTimeSlots(time2);
  
  for (const slot1 of slots1) {
    for (const slot2 of slots2) {
      if (slot1.day === slot2.day) {
        if (slot1.start < slot2.end && slot1.end > slot2.start) {
          return true;
        }
      }
    }
  }
  
  return false;
}

export default {
  studentSignup,
  studentLogin,
  updateStudent,
  adminLogin,
  updateAdmin,
  getAllCourses,
  addCourse,
  editCourse,
  deleteCourse,
  addRequest,
  approveRequest,
  rejectRequest,
  dropCourse,
  getStudentCourses,
  getPendingRequests,
  getStudentInSelectedCourse
};
