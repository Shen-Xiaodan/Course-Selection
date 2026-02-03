// Use localStorage instead of backend API for GitHub Pages deployment
import * as localStorageAPI from './localStorage';

// Re-export all functions from localStorage module
export const studentSignup = localStorageAPI.studentSignup;
export const studentLogin = localStorageAPI.studentLogin;
export const adminLogin = localStorageAPI.adminLogin;
export const getAllCourses = localStorageAPI.getAllCourses;
export const addCourse = localStorageAPI.addCourse;
export const editCourse = localStorageAPI.editCourse;
export const deleteCourse = localStorageAPI.deleteCourse;
export const addRequest = localStorageAPI.addRequest;
export const approveRequest = localStorageAPI.approveRequest;
export const rejectRequest = localStorageAPI.rejectRequest;
export const dropCourse = localStorageAPI.dropCourse;
export const updateStudent = localStorageAPI.updateStudent;
export const updateAdmin = localStorageAPI.updateAdmin;
export const getStudentInSelectedCourse = localStorageAPI.getStudentInSelectedCourse;
export const getPendingRequests = localStorageAPI.getPendingRequests;
export const getStudentCourses = localStorageAPI.getStudentCourses;

export default localStorageAPI;

