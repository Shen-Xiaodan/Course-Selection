import axios from 'axios';

// 创建 axios 实例，基础 URL 指向后端
// 在开发环境中使用相对路径，利用 vite 代理
// 在生产环境中使用完整 URL
const API = axios.create({
  baseURL: process.env.NODE_ENV === 'production'
    ? 'http://localhost:8080/api/v1'
    : '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 学生注册
export const studentSignup = (studentData) => {
  return API.post('/signup', studentData);
};

// 学生登录
export const studentLogin = (studentData) => {
  return API.post('/student_login', studentData);
};

// 管理员登录
export const adminLogin = (adminData) => {
  return API.post('/admin_login', adminData);
};

// 获取所有课程
export const getAllCourses = async () => {
  try {
    const response = await API.get('/courses');
    return response;
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    throw error;
  }
};

// 添加课程
export const addCourse = (courseData) => {
  return API.post('/addCourse', courseData);
};

// 编辑课程
export const editCourse = (courseData) => {
  return API.post('/editCourse', courseData);
};

// 删除课程
export const deleteCourse = (courseId) => {
  return API.delete(`/deleteCourse?c_id=${courseId}`);
};

// 添加选课请求
export const addRequest = (studentId, cId) => {
  return API.post('/addRequest', { student_id: studentId, c_id: cId });
};

// 批准请求
export const approveRequest = (studentId, cId) => {
  return API.post('/approveRequest', { student_id: studentId, c_id: cId });
};

// 拒绝请求
export const rejectRequest = (studentId, cId) => {
  return API.post('/rejectRequest', { student_id: studentId, c_id: cId });
};

// 退课
export const dropCourse = (studentId, courseId) => {
  return API.post('/dropCourse', { student_id: studentId, course_id: courseId });
};

// 更新学生信息
export const updateStudent = (studentData) => {
  return API.post('/updateStudent', studentData);
};

// 更新管理员信息
export const updateAdmin = (adminData) => {
  return API.post('/updateAdmin', adminData);
};

// 获取选课学生列表
export const getStudentInSelectedCourse = (courseId) => {
  return API.get(`/getStudentInSelectedCourse?course_id=${courseId}`);
};

// 获取所有待处理的申请
export const getPendingRequests = () => {
  return API.get('/getPendingRequests');
};

// get one student's all courses status
export const getStudentCourses = (studentId) => {
  return API.get(`/getStudentCourses?student_id=${studentId}`);
};

export default API;

