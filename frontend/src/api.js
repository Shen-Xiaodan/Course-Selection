import axios from 'axios';

//create axios instance
const API = axios.create({
  baseURL: process.env.NODE_ENV === 'production'
    ? 'http://localhost:8080/api/v1'
    : '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

//student signup
export const studentSignup = (studentData) => {
  return API.post('/signup', studentData);
};

//student login
export const studentLogin = (studentData) => {
  return API.post('/student_login', studentData);
};

//admin login
export const adminLogin = (adminData) => {
  return API.post('/admin_login', adminData);
};

//get all courses
export const getAllCourses = async () => {
  try {
    const response = await API.get('/courses');
    return response;
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    throw error;
  }
};

//add course
export const addCourse = (courseData) => {
  return API.post('/addCourse', courseData);
};

//edit course
export const editCourse = (courseData) => {
  return API.post('/editCourse', courseData);
};

//delete course
export const deleteCourse = (courseId) => {
  return API.delete(`/deleteCourse?c_id=${courseId}`);
};

//add request
export const addRequest = (studentId, cId) => {
  return API.post('/addRequest', { student_id: studentId, c_id: cId });
};

//approve request
export const approveRequest = (studentId, cId) => {
  return API.post('/approveRequest', { student_id: studentId, c_id: cId });
};

//reject request
export const rejectRequest = (studentId, cId) => {
  return API.post('/rejectRequest', { student_id: studentId, c_id: cId });
};

//drop course
export const dropCourse = (studentId, cId) => {
  return API.post('/dropCourse', { student_id: studentId, c_id: cId });
};

//update student
export const updateStudent = (studentData) => {
  return API.post('/updateStudent', studentData);
};

//update admin
export const updateAdmin = (adminData) => {
  return API.post('/updateAdmin', adminData);
};

//get students in selected course
export const getStudentInSelectedCourse = (courseId) => {
  return API.get(`/getStudentInSelectedCourse?course_id=${courseId}`);
};

//get pending requests
export const getPendingRequests = () => {
  return API.get('/getPendingRequests');
};

// get one student's all courses status
export const getStudentCourses = (studentId) => {
  return API.get(`/getStudentCourses?student_id=${studentId}`);
};

export default API;

