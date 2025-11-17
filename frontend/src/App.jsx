import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import "./App.css";
import * as api from "./api";

/* -------------------- role selection -------------------- */
function RoleSelect({ onSelectRole = () => {} }) {
  const navigate = useNavigate();

  const handleSelect = (role) => {
    onSelectRole(role);
    if (role === "student") navigate("/student/login");
    else navigate("/admin/login");
  };

  return (
    <div className="container">
      <div className="card">
        <h2>CUHKSZ Course Selection System</h2>
        <p>Select your role:</p>
        <div className="role-buttons button-group">
          <button onClick={() => handleSelect("student")}>Student</button>
          <button onClick={() => handleSelect("admin")}>Administrator</button>
        </div>
      </div>
    </div>
  );
}

/* -------------------- student registration -------------------- */
function StudentRegister({ onRegister }) {
  const [student_id, setStudentId] = useState("");
  const [username, setUsername] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);
    
    try {
      const response = await api.studentSignup({ student_id, username, contact, password });
      console.log("Signup response:", response.data);
      onRegister({ student_id, username, contact, password, selected: [] });
      alert("Registration successful! Please log in.");
      navigate("/student/login");
    } catch (error) {
      console.error("Signup error:", error);
      const errorMsg = error.response?.data?.error || error.message;
      setErrorMessage(errorMsg);
      
      // If student ID already exists, focus on the student ID field
      if (errorMsg.includes("already exists")) {
        setStudentId("");
        setTimeout(() => {
          document.querySelector('input[placeholder="Student ID"]')?.focus();
        }, 100);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Student Registration</h2>
        {errorMessage && (
          <div style={{ 
            background: '#fee2e2', 
            border: '1px solid #fca5a5', 
            color: '#dc2626', 
            padding: '12px', 
            borderRadius: '8px', 
            marginBottom: '16px',
            textAlign: 'left' 
          }}>
            {errorMessage}
          </div>
        )}
        <form onSubmit={handleSubmit} className="login-form form-column">
          <input
            type="text"
            placeholder="Username"
            required
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
          />
          <input
            type="text"
            placeholder="Student ID"
            required
            value={student_id}
            onChange={(e) => {
              setStudentId(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
            style={errorMessage && errorMessage.includes("already exists") ? {
              borderColor: '#dc2626',
              boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.2)'
            } : {}}
          />
          <input
            type="text"
            placeholder="Contact Information"
            value={contact}
            onChange={(e) => {
              setContact(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
          />
          <div className="button-group">
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Registering..." : "Register"}
            </button>
            <button type="button" onClick={() => navigate("/student/login")} disabled={isLoading}>
              Back to Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------- login -------------------- */
function Login({ role, onLogin, students, admins }) {
  const [student_id, setStudentId] = useState("");
  const [admin_id, setAdminId] = useState("");
  //const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (role === "student") {
      try {
        const response = await api.studentLogin({ student_id, password });
        console.log("Student login response:", response.data);
        const loginData = response.data.data;
        //use courseStatus to update selected
        const courseStatus = loginData.courseStatus || [];
        const studentData = {
          ...loginData.student,
          role: "student",
          selected: courseStatus.filter(c => c.status) //keep approved/pending/rejected
        };
        onLogin(studentData);
        navigate("/student/home");
      } catch (error) {
        console.error("Student login error:", error);
        alert("Login failed: " + (error.response?.data?.error || error.message));
      }
    } else {
      try {
        const response = await api.adminLogin({ admin_id, password });
        console.log("Admin login response:", response.data);
        const loginData = response.data.data;
        // destructure admin and pendingRequests from loginData
        const { admin, pendingRequests = [] } = loginData || {};
        if (!admin) {
          throw new Error("Invalid response data from server");
        }
        onLogin({ ...admin, role: "admin", pendingRequests });
        navigate("/admin/home");
      } catch (error) {
        console.error("Admin login error:", error);
        alert("Login failed: " + (error.response?.data?.error || error.message));
      }
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>{role === "student" ? "Student Login" : "Administrator Login"}</h2>
        <form onSubmit={handleSubmit} className="login-form form-column">
          <input
            type="text"
            placeholder={role === "student" ? "Student ID" : "Admin ID"}
            required
            value={role === "student" ? student_id : admin_id}
            onChange={(e) => {
              // update both student_id and username so test-account and admin both work
              setStudentId(e.target.value);
              setAdminId(e.target.value);
            }}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="button-group">
            <button type="submit">Login</button>
            <button type="button" onClick={() => navigate("/")}>Back</button>
          </div>
        </form>
        {role === "student" && (
          <p style={{ marginTop: 12 }}>
            No account?{" "}
            <span className="link" onClick={() => navigate("/student/register")}>
              Register here
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------- student home -------------------- */
function StudentHome({ user, updateStudent, allCourses, addRequest, logout }) {
  const [view, setView] = useState("menu");
  const [viewHistory, setViewHistory] = useState([]);
  const [studentCourses, setStudentCourses] = useState([]);

  //get student's all courses
  const fetchStudentCourses = async () => {
    try {
      const response = await api.getStudentCourses(user.student_id);
      console.log("Full response:", response);
      console.log("Student courses response.data:", response.data);
      console.log("Type of response.data:", typeof response.data);
      console.log("Is array?", Array.isArray(response.data));

      //handle empty response
      let coursesData = response.data;

      //if response.data is an empty object, set it to empty array
      if (coursesData && typeof coursesData === 'object' && !Array.isArray(coursesData) && Object.keys(coursesData).length === 0) {
        coursesData = [];
      }

      setStudentCourses(Array.isArray(coursesData) ? coursesData : []);

      // update user's selected courses
      const selectedCourses = Array.isArray(coursesData)
        ? coursesData.filter(c => c.status && c.status !== null && c.status !== '')
        : [];
      console.log("Selected courses after filter:", selectedCourses);
      updateStudent({
        ...user,
        selected: selectedCourses
      });
    } catch (error) {
      console.error("Failed to fetch student courses:", error);
      setStudentCourses([]);
    }
  };

  useEffect(() => {
    fetchStudentCourses();
    //update every 5 seconds
    const intervalId = setInterval(fetchStudentCourses, 5000);
    return () => clearInterval(intervalId);
  }, [user.student_id]);

  // When student clicks Add, create a pending request instead of instantly enrolling
  const handleAdd = async (course) => {
    // avoid duplicate pending/enrolled
    const existing = studentCourses.find((c) => c.c_id === course.c_id);
    if (existing && (existing.status === "pending" || existing.status === "enrolled")) {
      alert("You already requested or enrolled this course.");
      return;
    }
    
    try {
      await addRequest(user.student_id, course);
      //update immediately
      setStudentCourses(prev => [
        ...prev,
        { ...course, status: 'pending' }
      ]);
    } catch (error) {
      console.error("Add request error:", error);
      alert("Failed to add request: " + error.message);
    }
  };

  const handleDrop = async (course) => {
    try {
      if (!course || !course.c_id) {
        alert("Invalid course!");
        return;
      }

      const studentId = user?.student_id;
      await api.dropCourse(studentId, course.c_id);

      //update immediately
      setStudentCourses(prev => prev.filter((c) => c.c_id !== course.c_id));

      // Remove the course from selected list
      updateStudent({
        ...user,
        selected: user.selected.filter((c) => c.c_id !== course.c_id),
      });
      alert("Course dropped successfully!");
    } catch (error) {
      console.error("Drop course error:", error);
      alert("Failed to drop course: " + (error.response?.data?.error || error.message));
    }
  };

  const handleUpdateInfo = async (newUserData) => {
    try {
      await api.updateStudent(newUserData);
      updateStudent(newUserData);
      alert("Information updated!");
    } catch (error) {
      console.error("Update student error:", error);
      alert("Failed to update information: " + (error.response?.data?.error || error.message));
    }
  };

  //click view selected courses, fetch latest data
  const handleViewSelected = async () => {
    await fetchStudentCourses();
    setView("selected");
  };

  return (
    <div className="page">
      <div className="card">
        <h2>Welcome, {user.username}</h2>

        {view === "menu" && (
          <div className="menu-grid">
            <button onClick={() => setView("all")}>View All Courses</button>
            <button onClick={handleViewSelected}>View Selected Courses</button>
            <button onClick={() => setView("info")}>Modify Personal Information</button>
            <button onClick={logout}>Logout</button>
          </div>
        )}

        {view === "all" && (
          <div>
            <h3>All Courses</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Course ID</th>
                    <th>Course title</th>
                    <th>Credits</th>
                    <th>Time</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allCourses.map((c) => {
                    const sel = studentCourses.find(sc => sc.c_id === c.c_id);
                    const status = sel ? sel.status : null;
                    return (
                      <tr key={c.id}>
                        <td>{c.c_id}</td>
                        <td>{c.name}</td>
                        <td>{c.credit}</td>
                        <td>{c.time}</td>
                        <td>{c.location}</td>
                        <td>
                          {status === "pending" && <span>Pending</span>}
                          {(status === "enrolled" || status === "approved") && <span style={{color: '#10b981', fontWeight: '600'}}>Enrolled</span>}
                          {status === "rejected" && <button onClick={() => handleAdd(c)}>Request Again</button>}
                          {!status && <button onClick={() => handleAdd(c)}>Add</button>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="button-group" style={{ justifyContent: "space-between", marginTop: 12 }}>
              <button onClick={() => setView("menu")}>Back</button>
              <button onClick={logout}>Logout</button>
            </div>
          </div>
        )}

        {view === "selected" && (
          <div>
            <h3>Selected Courses</h3>
            {console.log("user.selected:", user.selected)}
            {console.log("user.selected length:", user.selected?.length)}
            {(!user.selected || user.selected.length === 0) ? (
              <p>No selected courses.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Course ID</th>
                    <th>Course Title</th>
                    <th>Credits</th>
                    <th>Time</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {user.selected.map((c) => (
                    <tr key={c.id}>
                      <td>{c.c_id}</td>
                      <td>{c.name}</td>
                      <td>{c.credit}</td>
                      <td>{c.time}</td>
                      <td>{c.location}</td>
                      <td>
                        {(c.status === 'approved' || c.status === 'enrolled') && 
                          <span style={{color: '#10b981', fontWeight: '600'}}>enrolled</span>
                        }
                        {c.status === 'pending' && <span>pending</span>}
                        {c.status === 'rejected' && <span>rejected</span>}
                        {!c.status && <span style={{color: '#10b981', fontWeight: '600'}}>enrolled</span>}
                      </td>
                      <td>
                        {c.status === "pending" && <button onClick={() => handleDrop(c)}>Cancel</button>}
                        {c.status === "rejected" && <button onClick={() => handleAdd(c)}>Request Again</button>}
                        {(c.status === "enrolled" || c.status === "approved") && <button onClick={() => handleDrop(c)}>Drop</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="button-group" style={{ justifyContent: "space-between", marginTop: 12 }}>
              <button onClick={() => setView("menu")}>Back</button>
              <button onClick={logout}>Logout</button>
            </div>
          </div>
        )}

        {view === "info" && (
          <ModifyInfo user={user} onSave={handleUpdateInfo} onBack={() => setView("menu")} logout={logout} />
        )}
      </div>
    </div>
  );
}

/* -------------------- personal info edit-student -------------------- */
function ModifyInfo({ user, onSave, onBack, logout }) {
  const [name, setName] = useState(user.name || user.username || "");
  const [contact, setContact] = useState(user.contact || "");
  const [password, setPassword] = useState("");  //don't show original password

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        student_id: user.student_id,  
        username: name, 
        contact: contact,
        password: password || user.password  //keep original password if not changed
      };
      await api.updateStudent(updatedData);
      onSave(updatedData);
      //alert("Information updated successfully!");
    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update information: " + error.message);
    }
  };

  return (
    <div>
      <h3>Modify Personal Information</h3>
      <form onSubmit={handleSubmit} className="form-column">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
        />
        <input
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Contact Information"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />
        <div className="button-group">
          <button type="submit">Save</button>
          <button type="button" onClick={onBack}>Back</button>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </form>
    </div>
  );
}

/* -------------------- admin home -------------------- */
function AdminHome({ user, allCourses, addCourse, editCourse, deleteCourse, students, updateStudent, updateAdmin, approveRequest, rejectRequest, logout }) {
  const [view, setView] = useState("menu");
  const [viewHistory, setViewHistory] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [newCourse, setNewCourse] = useState({ name: "", credit: 3, time: "", location: "" });
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [pendingRequests, setPendingRequests] = useState(Array.isArray(user.pendingRequests) ? user.pendingRequests : []);

  //get all pending requests
  useEffect(() => {
    const fetchPendingRequests = async () => {
      try {
        const response = await api.getPendingRequests();
        console.log("Pending requests response:", response);
        if (response.data) {
          console.log("Setting pending requests:", response.data);
          setPendingRequests(Array.isArray(response.data) ? response.data : []);
        }
      } catch (error) {
        console.error("Failed to fetch pending requests:", error);
      }
    };

    //fetch immediately
    fetchPendingRequests();

    //update every 10 seconds
    const intervalId = setInterval(fetchPendingRequests, 10000);
    return () => clearInterval(intervalId);
  }, []);

  const navigateTo = (next) => {
    setViewHistory((h) => [...h, view]);
    setView(next);
  };
  const goBack = () => {
    setViewHistory((h) => {
      if (h.length === 0) {
        setView("menu");
        return [];
      }
      const newH = [...h];
      const last = newH.pop();
      setView(last || "menu");
      return newH;
    });
  };

  const startEditCourse = (course) => {
    setEditingCourse({ ...course });
    navigateTo("Edit course");
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    editCourse(editingCourse);
    setEditingCourse(null);
    goBack();
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    addCourse(newCourse);
    setNewCourse({ name: "", credit: 3, time: "", location: "" });
    goBack();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure to delete this course?")) {
      deleteCourse(id);
    }
  };

  //get pending requests after approve/reject
  const handleApprove = async (student_id, c_id) => {
    try {
      await approveRequest(student_id, c_id);
      //get pending requests
      const response = await api.getPendingRequests();
      setPendingRequests(Array.isArray(response.data) ? response.data : []);
      //alert("Request approved successfully!");
    } catch (error) {
      console.error("Approve error:", error);
      alert("Failed to approve request: " + error.message);
    }
  };

  const handleReject = async (student_id, c_id) => {
    try {
      await rejectRequest(student_id, c_id);
      //get pending requests
      const response = await api.getPendingRequests();
      setPendingRequests(Array.isArray(response.data) ? response.data : []);
      //alert("Request rejected successfully!");
    } catch (error) {
      console.error("Reject error:", error);
      alert("Failed to reject request: " + error.message);
    }
  };

  //store students in selected course
  const [courseStudents, setCourseStudents] = useState([]);

  //fetch students in selected course
  const fetchCourseDetails = async (courseId) => {
    try {
      const response = await api.getStudentInSelectedCourse(courseId);
      console.log("Course students response:", response.data);
      setCourseStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch course students:", error);
      setCourseStudents([]);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2>Welcome, {user.username} (Admin)</h2>

        {view === "menu" && (
          <div className="menu-grid">
            <button onClick={() => navigateTo("Manage courses")}>Manage Courses</button>
            <button onClick={() => navigateTo("Manage student requests")}>Manage Student Requests</button>
            <button onClick={() => navigateTo("View registration status")}>View Registration Status</button>
            <button onClick={() => navigateTo("Edit information")}>Edit account information</button>
            <button onClick={logout}>Logout</button>
          </div>
        )}

        {view === "Manage student requests" && (
          <div>
            <h3>Pending Requests</h3>
            {pendingRequests.length === 0 ? (
              <p>No pending requests.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Course Title</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRequests.map((r, idx) => (
                      <tr key={idx}>
                        <td>{r.student_id}</td>
                        <td>{r.c_id}</td>
                        <td>
                          <button onClick={() => handleApprove(r.student_id, r.c_id)}>Approve</button>
                          <button onClick={() => handleReject(r.student_id, r.c_id)}>Reject</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="button-group" style={{ marginTop: 12 }}>
              <button onClick={goBack}>Back</button>
              <button onClick={logout}>Logout</button>
            </div>
          </div>
        )}

        {view === "Edit information" && (
          <div>
            <h3>Edit Information</h3>
            <EditAdminInfo
              user={user}
              onSave={(newAdminData) => {
                updateAdmin(newAdminData);
                goBack();
              }}
              onBack={goBack}
              logout={logout}
            />
          </div>
        )}

        {view === "View registration status" && (
          <div>
            <h3>View Registration Status</h3>
            {/* <p>Total Students: {students.length}</p> */}
            <div className="scrollable-list">
              <ul>
                {allCourses.map((c) => {
                  // count approved/enrolled only
                  const count = students.reduce((acc, s) => acc + ((s.selected||[]).find(sc => sc.id === c.id && sc.status === 'enrolled') ? 1 : 0), 0);
                  return (
                    <li key={c.id} className="course-item" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                      <div>
                        <strong>{c.name}</strong> ({c.c_id}) 
                      </div>
                      <div style={{display:'flex', gap:8}}>
                        <button onClick={async () => {
                          setSelectedCourseId(c.id);
                          await fetchCourseDetails(c.id);
                          navigateTo("Course details");
                        }}>Details</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="button-group" style={{ marginTop: 12 }}>
              <button onClick={goBack}>Back</button>
              <button onClick={logout}>Logout</button>
            </div>
          </div>
        )}

        {view === "Course details" && selectedCourseId && (
          <div>
            <h3>Course Details</h3>
            <p>Students for course: {allCourses.find(c => c.id === selectedCourseId)?.name}</p>
            <p>Total Enrolled: {courseStudents.length}</p>
            <div className="scrollable-list">
              <table style={{width: '100%', borderCollapse: 'collapse'}}>
                <thead>
                  <tr style={{borderBottom: '2px solid #ddd', textAlign: 'left'}}>
                    <th style={{padding: '8px'}}>Student ID</th>
                    <th style={{padding: '8px'}}>Name</th>
                    <th style={{padding: '8px'}}>Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {courseStudents.map((s, index) => (
                    <tr key={s.student_id || index} style={{borderBottom: '1px solid #eee'}}>
                      <td style={{padding: '8px'}}>{s.student_id}</td>
                      <td style={{padding: '8px'}}><strong>{s.username}</strong></td>
                      <td style={{padding: '8px'}}>{s.contact || "no contact"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="button-group" style={{ marginTop: 12 }}>
              <button onClick={() => { setSelectedCourseId(null); setCourseStudents([]); goBack(); }}>Back</button>
              <button onClick={logout}>Logout</button>
            </div>
          </div>
        )}

        {view === "Manage courses" && (
          <div>
            <h3>Manage Courses</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Course ID</th>
                    <th>Course Title</th>
                    <th>Credits</th>
                    <th>Time</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allCourses.map((c) => (
                    <tr key={c.id}>
                      <td>{c.c_id}</td>
                      <td>{c.name}</td>
                      <td>{c.credit}cr</td>
                      <td>{c.time}</td>
                      <td>{c.location}</td>
                      <td>
                        <button onClick={() => startEditCourse(c)}>Edit</button>{" "}
                        <button onClick={() => handleDelete(c.c_id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="button-group" style={{ marginTop: 12 }}>
              <button onClick={() => navigateTo("Add course")} className="add">Add Course</button>
              <button onClick={goBack}>Back</button>
              <button onClick={logout}>Logout</button>
            </div>
          </div>
        )}

        {view === "Add course" && (
          <div>
            <h3>Add Course</h3>
            <form onSubmit={handleAddSubmit} className="form-column">
              <input placeholder="Course ID" type="text" required value={newCourse.c_id} onChange={(e) => setNewCourse({ ...newCourse, c_id: e.target.value })} />
              <input placeholder="Name" type="text" required value={newCourse.name} onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })} />
              <input placeholder="Credits" type="number" required value={newCourse.credit} onChange={(e) => setNewCourse({ ...newCourse, credit: Number(e.target.value) })} />
              <input placeholder="Time" type="text" value={newCourse.time} onChange={(e) => setNewCourse({ ...newCourse, time: e.target.value })} />
              <input placeholder="Location" type="text" value={newCourse.location} onChange={(e) => setNewCourse({ ...newCourse, location: e.target.value })} />
              <div className="button-group" style={{ marginTop: 8 }}>
                <button type="submit">Add</button>
                <button type="button" onClick={goBack}>Back</button>
                <button type="button" onClick={logout}>Logout</button>
              </div>
            </form>
          </div>
        )}

        {view === "Edit course" && editingCourse && (
          <div>
            <h3>Edit Course</h3>
            <form onSubmit={handleEditSubmit} className="form-column">
              <input placeholder="Name" type="text" required value={editingCourse.name} onChange={(e) => setEditingCourse({ ...editingCourse, name: e.target.value })} />
              <input placeholder="Credits" type="number" required value={editingCourse.credit} onChange={(e) => setEditingCourse({ ...editingCourse, credit: Number(e.target.value) })} />
              <input placeholder="Time" type="text" value={editingCourse.time} onChange={(e) => setEditingCourse({ ...editingCourse, time: e.target.value })} />
              <input placeholder="Location" type="text" value={editingCourse.location} onChange={(e) => setEditingCourse({ ...editingCourse, location: e.target.value })} />
              <div className="button-group" style={{ marginTop: 8 }}>
                <button type="submit">Save</button>
                <button type="button" onClick={() => { setEditingCourse(null); goBack(); }}>Back</button>
                <button type="button" onClick={logout}>Logout</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------- edit admin info component -------------------- */
function EditAdminInfo({ user, onSave, onBack, logout }) {
  const [username, setUsername] = useState(user?.username || "");
  const [contact, setContact] = useState(user?.contact || "");
  const [password, setPassword] = useState("");  //don't show original password

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        admin_id: user.admin_id,  
        username: username,
        contact: contact,
        password: password || user.password,  //keep original password if not changed
        role: "admin"
      };
      await api.updateAdmin(updatedData);
      onSave(updatedData);
      alert("Information updated successfully!");
    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update information: " + error.message);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="form-column">
        {/* cannot change admin_id */}
        <input type="text" value={user?.admin_id || ""} disabled placeholder="Admin ID" />
        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" />
        <input type="text" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Contact" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
        <div className="button-group">
          <button type="submit">Save</button>
          <button type="button" onClick={onBack}>Back</button>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </form>
    </div>
  );
}

/* -------------------- control access -------------------- */
function ProtectedRoute({ user, role, children }) {
  if (!user) return <Navigate to="/" />;
  if (user.role !== role) return <Navigate to="/" />;
  return children;
}

/* -------------------- main app -------------------- */
export default function App() {
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [admins, setAdmins] = useState([
    //{ admin_id: "ADM001", username: "admin", contact: "", password: "1234", role: "admin" }
  ]);
  const [allCourses, setAllCourses] = useState([]);
  

  const navigate = useNavigate();

  // Fetch all courses from database on app initialization
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.getAllCourses();
        setAllCourses(response.data);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        // Keep empty array if fetch fails
      }
    };
    fetchCourses();
  }, []);

  const logout = () => {
    setUser(null);
    navigate("/");
  };

  // update admin info in admins table and sync current logged-in user
  const updateAdmin = (newAdminData) => {
    setAdmins(prev => prev.map(a => {
      // match by admin_id
      if (newAdminData.admin_id && a.admin_id === newAdminData.admin_id) {
        return { ...a, ...newAdminData };
      }
      return a;
    }));
    // Update current logged-in user if they are an admin
    if (user && user.role === "admin" && user.admin_id === newAdminData.admin_id) {
      setUser(prev => ({ ...prev, ...newAdminData }));
    }
  };

  // add enrollment request: add selected entry with status 'pending' to that student
  const addRequest = async (studentId, course) => {
    try {
      await api.addRequest(studentId, course.c_id);
      //update frontend immediately
      setStudents(prev => {
        const found = prev.find(s => s.student_id === studentId);
        if (!found) {
          const newStudent = {
            student_id: studentId,
            username: studentId,
            contact: "",
            password: "",
            selected: [{ ...course, status: 'pending' }]
          };
          return [...prev, newStudent];
        } else {
          return prev.map(s => {
            if (s.student_id !== studentId) return s;
            return {
              ...s,
              selected: [...(s.selected || []), { ...course, status: 'pending' }]
            };
          });
        }
      });

      //if current user is the one adding request, update user's selected courses
      if (user && user.student_id === studentId) {
        setUser(prevUser => ({
          ...prevUser,
          selected: [...(prevUser.selected || []), { ...course, status: 'pending' }]
        }));
      }
      alert("Request submitted (pending).");
    } catch (error) {
      console.error("Add request error:", error);
      alert("Failed to submit request: " + (error.response?.data?.error || error.message));
    }
  };

  // approve request -> set status to enrolled
  const approveRequest = async (studentId, courseId) => {
    try {
      await api.approveRequest(studentId, courseId);
      //update frontend immediately
      setStudents(prev => prev.map(s => {
        if (s.student_id === studentId) {
          return {
            ...s,
            selected: (s.selected || []).map(sc => 
              sc.c_id === courseId ? { ...sc, status: 'approved' } : sc
            )
          };
        }
        return s;
      }));
      
      if (user && user.student_id === studentId) {
        setUser(u => ({
          ...u,
          selected: (u.selected || []).map(sc =>
            sc.c_id === courseId ? { ...sc, status: 'approved' } : sc
          )
        }));
      }
      alert("Request approved.");
    } catch (error) {
      console.error("Approve request error:", error);
      alert("Failed to approve request: " + (error.response?.data?.error || error.message));
    }
  };

  const rejectRequest = async (studentId, courseId) => {
    try {
      await api.rejectRequest(studentId, courseId);
      setStudents(prev => prev.map(s => {
        if (s.student_id === studentId) {
          return {
            ...s,
            selected: (s.selected || []).map(sc =>
              sc.c_id === courseId ? { ...sc, status: 'rejected' } : sc
            )
          };
        }
        return s;
      }));
      
      if (user && user.student_id === studentId) {
        setUser(u => ({
          ...u,
          selected: (u.selected || []).map(sc =>
            sc.c_id === courseId ? { ...sc, status: 'rejected' } : sc
          )
        }));
      }
      alert("Request rejected.");
    } catch (error) {
      console.error("Reject request error:", error);
      alert("Failed to reject request: " + (error.response?.data?.error || error.message));
    }
  };

  const updateStudent = (updatedUser) => {
    setUser(updatedUser);
    setStudents((prev) =>
      prev.map((s) => (s.username === updatedUser.username ? updatedUser : s))
    );
  };

  // prevent duplicate registration
  const handleRegister = (newStudent) => {
    setStudents(prev => {
      const exists = prev.find(s => s.student_id === newStudent.student_id);
      if (exists) return prev;
      return [...prev, { ...newStudent, selected: [] }]; // ensure selected array initialization
    });
  };

  const addCourse = async (course) => {
    try {
      const nextId = allCourses.length ? Math.max(...allCourses.map(c => c.id)) + 1 : 1;
      const courseData = { id: nextId, ...course, c_id: course.c_id || `CSC${nextId}` };
      await api.addCourse(courseData);
      setAllCourses((prev) => [...prev, courseData]);
      alert("Course added.");
    } catch (error) {
      console.error("Add course error:", error);
      alert("Failed to add course: " + (error.response?.data?.error || error.message));
    }
  };

  const editCourse = async (updated) => {
    try {
      await api.editCourse(updated);
      setAllCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setStudents((prev) => prev.map(s => ({ ...s, selected: s.selected.map(sc => sc.id === updated.id ? updated : sc) })));
      if (user && user.role === "student") {
        const updatedUser = { ...user, selected: user.selected.map(sc => sc.id === updated.id ? updated : sc) };
        setUser(updatedUser);
      }
      alert("Course updated.");
    } catch (error) {
      console.error("Edit course error:", error);
      alert("Failed to update course: " + (error.response?.data?.error || error.message));
    }
  };

  const deleteCourse = async (c_id) => {
    try {
      await api.deleteCourse(c_id);
      setAllCourses((prev) => prev.filter((c) => c.c_id !== c_id));
      setStudents((prev) => prev.map(s => ({
        ...s,
        selected: (s.selected || []).filter(sc => sc.c_id !== c_id)
      })));

      if (user && user.role === "student") {
        const updatedUser = {
          ...user,
          selected: (user.selected || []).filter(sc => sc.c_id !== c_id)
        };
        setUser(updatedUser);
      }
      alert("Course deleted.");
    } catch (error) {
      console.error("Delete course error:", error);
      alert("Failed to delete course: " + (error.response?.data?.error || error.message));
    }
  };

  return (
    <Routes>
      <Route path="/" element={<RoleSelect />} />
      <Route
        path="/student/register"
        element={<StudentRegister onRegister={handleRegister} />}
      />
      <Route
        path="/student/login"
        element={<Login role="student" onLogin={(u) => {
          //use username if exists, otherwise use student_id
          const newStudent = {
            student_id: u.student_id,
            username: u.username || u.student_id,
            contact: u.contact || "",
            password: u.password || "",
            selected: u.selected || [],
            role: "student"
          };
          setStudents(prev => {
            const exists = prev.find(s => s.student_id === u.student_id);
            if (!exists) {
              return [...prev, newStudent];
            }
            return prev.map(s => s.student_id === u.student_id ? newStudent : s);
          });
          setUser(newStudent);
        }} students={students} />}
      />

      <Route
        path="/admin/login"
        element={<Login role="admin" admins={admins} onLogin={(admin) => {
          if (admin) {
            setUser({ ...admin, role: "admin" });
          }
        }} />}
      />

      <Route
        path="/student/home"
        element={
          <ProtectedRoute user={user} role="student">
            <StudentHome user={user} updateStudent={updateStudent} allCourses={allCourses} addRequest={addRequest} logout={logout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/home"
        element={
          <ProtectedRoute user={user} role="admin">
            <AdminHome user={user || admins[0]} allCourses={allCourses} addCourse={addCourse} editCourse={editCourse} deleteCourse={deleteCourse} students={students} updateStudent={(s) => {
              setStudents(prev => prev.map(p => p.username === s.username ? s : p));
            }} updateAdmin={updateAdmin} approveRequest={approveRequest} rejectRequest={rejectRequest} logout={logout} />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
