import java.sql.*;
import java.util.*;
import java.io.*;
import java.util.Properties;
import com.sun.net.httpserver.*;
import java.net.InetSocketAddress;

public class java_backend {
    private static String DB_URL;
    private static String DB_USER;
    private static String DB_PASSWORD;
    private static int FRONTEND_PORT;
    private static HttpServer server;

    //static block to initialize database connection parameters
    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            System.err.println("MySQL JDBC Driver not found: " + e.getMessage());
        }
        loadConfiguration();
    }

    //load database configuration from config.properties file
    private static void loadConfiguration() {
        Properties props = new Properties();

        //first try to load from environment file
        try (InputStream input  = new FileInputStream("config.properties")) {
            props.load(input);
            System.out.println("Configuration file loaded successfully from config.properties file.");
        } catch (IOException e) {
            System.out.println("Configuration file not found. Loading default configuration.");
            System.out.println("Will use environment variables.");
        }

        //load from environment variables or properties
        DB_URL = getConfigValue(props, "DB_URL", "db.url", "jdbc:mysql://localhost:3306/courseselect");
        DB_USER = getConfigValue(props, "DB_USER", "db.user", "root");
        DB_PASSWORD = getConfigValue(props, "DB_PASSWORD", "db.password", "password");

        String portStr = getConfigValue(props, "FRONTEND_PORT", "frontend.port", "8080");
        try{
            FRONTEND_PORT = Integer.parseInt(portStr);
        } catch (NumberFormatException e) {
            System.err.println("Invalid frontend port: " + portStr);
            FRONTEND_PORT = 8080;
        }

        if (DB_URL == null || DB_USER == null || DB_PASSWORD == null) {
            System.err.println("Database configuration is incomplete. Please check your config.properties file or environment variables.");
            System.exit(1);
        }

        System.out.println("Database URL: " + DB_URL);
        System.out.println("Database configuration loaded successfully.");
    }

    private static String getConfigValue(Properties props, String envVar, String propKey, String defaultValue) {
        String envValue = System.getenv(envVar);
        if (envValue != null && !envValue.trim().isEmpty()) {
            return envValue;
        }
        String propValue = props.getProperty(propKey);
        if (propValue != null && !propValue.trim().isEmpty()) {
            return propValue;
        }
        return defaultValue;
    }

    public static void main(String[] args) throws Exception {
        try {
            server = HttpServer.create(new InetSocketAddress(FRONTEND_PORT), 0);
            System.out.println("Server started on port " + FRONTEND_PORT);

            // Handle OPTIONS requests for CORS preflight
            server.createContext("/api/v1/", exchange -> {
                if ("OPTIONS".equals(exchange.getRequestMethod())) {
                    exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
                    exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
                    exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
                    exchange.sendResponseHeaders(204, -1);
                    exchange.close();
                }
            });

            // Signup endpoint
            server.createContext("/api/v1/signup", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        Student new_student = parseStudent(body);
                        Student newStudent = signup(new_student);
                        sendResponse(exchange, 201, toJson(Map.of("message", "Signup successful", "data", newStudent)));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Signup failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Student login endpoint
            server.createContext("/api/v1/student_login", exchange -> {
                if ("OPTIONS".equals(exchange.getRequestMethod())) {
                    exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
                    exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
                    exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
                    exchange.sendResponseHeaders(204, -1);
                    exchange.close();
                    return;
                }
                
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        Student login_student = parseStudent(body);
                        Map<String, Object> result = student_login(login_student);
                        
                        if((Boolean)result.get("success")) {
                            sendResponse(exchange, 200, toJson(Map.of(
                                "message", "Login successful",
                                "data", result.get("data")
                            )));
                        } else {
                            sendResponse(exchange, 401, toJson(Map.of(
                                "message", "Login failed",
                                "error", result.get("error")
                            )));
                        }
                    } catch (Exception e) {
                        e.printStackTrace();
                        sendResponse(exchange, 500, toJson(Map.of(
                            "message", "Login failed",
                            "error", e.getMessage()
                        )));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Admin login endpoint
            server.createContext("/api/v1/admin_login", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        Admin login_admin = parseAdmin(body);
                        Map<String, Object> result = admin_login(login_admin);
                        if((Boolean)result.get("success")) {
                            sendResponse(exchange, 200, toJson(Map.of("message", "Login successful", "data", result.get("data"))));
                        } else {
                            sendResponse(exchange, 401, toJson(Map.of("message", "Login failed", "error", result.get("error"))));
                        }
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Login failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Add course endpoint
            server.createContext("/api/v1/addCourse", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        Course new_course = parseCourse(body);
                        Course newCourse = addCourse(new_course);
                        sendResponse(exchange, 201, toJson(newCourse));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Add course failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Edit course endpoint
            server.createContext("/api/v1/editCourse", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        Course updated_course = parseCourse(body);
                        Course updatedCourse = editCourse(updated_course);
                        if (updatedCourse != null) {
                            sendResponse(exchange, 200, toJson(updatedCourse));
                        } else {
                            sendResponse(exchange, 400, toJson(Map.of("message", "Edit course failed", "error", "Invalid course")));
                        }
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Edit course failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Delete course endpoint
            server.createContext("/api/v1/deleteCourse", exchange -> {
                if ("DELETE".equals(exchange.getRequestMethod())) {
                    try {
                        String query = exchange.getRequestURI().getQuery();
                        String course_id = getQueryParam(query, "c_id");
                        deleteCourse(course_id);
                        sendResponse(exchange, 200, toJson(Map.of("message", "Delete course successful")));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Delete course failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Get all courses endpoint
            server.createContext("/api/v1/courses", exchange -> {
                if ("GET".equals(exchange.getRequestMethod())) {
                    try {
                        List<Course> courses = getAllCourses();
                        StringBuilder sb = new StringBuilder("[");
                        for (int i = 0; i < courses.size(); i++) {
                            if (i > 0) sb.append(",");
                            sb.append(courseToJson(courses.get(i)));
                        }
                        sb.append("]");
                        sendResponse(exchange, 200, sb.toString());
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Get courses failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Add request endpoint
            server.createContext("/api/v1/addRequest", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        String student_id = extractJsonString(body, "student_id");
                        String c_id = extractJsonString(body, "c_id");
                        addRequest(student_id, c_id);
                        sendResponse(exchange, 201, toJson(Map.of("message", "Request added successfully")));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Add request failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Approve request endpoint
            server.createContext("/api/v1/approveRequest", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        System.out.println("Approve request body: " + body);
                        String student_id = extractJsonString(body, "student_id");
                        String c_id = extractJsonString(body, "c_id");
                        System.out.println("Approving request - student_id: " + student_id + ", c_id: " + c_id);
                        approveRequest(student_id, c_id);
                        System.out.println("Request approved successfully");
                        sendResponse(exchange, 200, toJson(Map.of("message", "Request approved successfully")));
                    } catch (Exception e) {
                        System.err.println("Approve request error: " + e.getMessage());
                        e.printStackTrace();
                        sendResponse(exchange, 500, toJson(Map.of("message", "Approve request failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Reject request endpoint
            server.createContext("/api/v1/rejectRequest", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        String student_id = extractJsonString(body, "student_id");
                        String c_id = extractJsonString(body, "c_id");
                        rejectRequest(student_id, c_id);
                        sendResponse(exchange, 200, toJson(Map.of("message", "Request rejected successfully")));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Reject request failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Drop course endpoint
            server.createContext("/api/v1/dropCourse", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        String student_id = extractJsonString(body, "student_id");
                        String c_id = extractJsonString(body, "c_id");
                        dropCourse(student_id, c_id);
                        sendResponse(exchange, 200, toJson(Map.of("message", "Course dropped successfully")));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Drop course failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Update student endpoint
            server.createContext("/api/v1/updateStudent", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        Student student = parseStudent(body);
                        updateStudent(student);
                        sendResponse(exchange, 200, toJson(Map.of("message", "Student updated successfully")));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Update student failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            // Update admin endpoint
            server.createContext("/api/v1/updateAdmin", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    try {
                        String body = readRequestBody(exchange);
                        Admin admin = parseAdmin(body);
                        updateAdmin(admin);
                        sendResponse(exchange, 200, toJson(Map.of("message", "Admin updated successfully")));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Update admin failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            //get student's all courses
            server.createContext("/api/v1/getStudentCourses", exchange -> {
                if ("GET".equals(exchange.getRequestMethod())) {
                    try {
                        String student_id = getQueryParam(exchange.getRequestURI().getQuery(), "student_id");
                        List<Map<String, Object>> courseStatus = getStudentCourses(student_id);
                        sendResponse(exchange, 200, toJson(courseStatus));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Get student courses failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            //get students in selected course
            server.createContext("/api/v1/getStudentInSelectedCourse", exchange -> {
                if ("GET".equals(exchange.getRequestMethod())) {
                    try {
                        String courseIdStr = getQueryParam(exchange.getRequestURI().getQuery(), "course_id");
                        int courseId = Integer.parseInt(courseIdStr);
                        List<Student> students = getStudentInSelectedCourse(courseId);
                        sendResponse(exchange, 200, toJson(students));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Get students in course failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            //get all pending requests
            server.createContext("/api/v1/getPendingRequests", exchange -> {
                if ("GET".equals(exchange.getRequestMethod())) {
                    try {
                        List<Map<String, Object>> pendingRequests = getPendingRequests();
                        sendResponse(exchange, 200, toJson(pendingRequests));
                    } catch (Exception e) {
                        sendResponse(exchange, 500, toJson(Map.of("message", "Get pending requests failed", "error", e.getMessage())));
                    }
                } else {
                    sendResponse(exchange, 405, "Method not allowed");
                }
            });

            server.setExecutor(null);
            server.start();
            System.out.println("Server is running...");
        } catch (Exception e) {
            System.err.println("Failed to start server: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // Helper methods for HTTP handling
    private static String readRequestBody(HttpExchange exchange) throws IOException {
        InputStream is = exchange.getRequestBody();
        StringBuilder sb = new StringBuilder();
        byte[] buffer = new byte[1024];
        int len;
        while ((len = is.read(buffer)) != -1) {
            sb.append(new String(buffer, 0, len));
        }
        return sb.toString();
    }

    private static void sendResponse(HttpExchange exchange, int statusCode, String response) throws IOException {
        try {
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
            
            //set response headers
            exchange.sendResponseHeaders(statusCode, response.getBytes().length);
            
            //write response, use try-with-resources to ensure the stream is closed
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(response.getBytes());
                os.flush();
            }
        } catch (Exception e) {
            System.err.println("Error sending response: " + e.getMessage());
            throw e;
        }
    }

    private static String getQueryParam(String query, String param) {
        if (query == null) return null;
        for (String pair : query.split("&")) {
            String[] kv = pair.split("=");
            if (kv.length == 2 && kv[0].equals(param)) {
                return kv[1];
            }
        }
        return null;
    }

    //Simple JSON conversion methods (without Gson)
    private static String toJson(Object obj) {
        if (obj instanceof List) {
            return listToJson((List<?>) obj);
        } else if (obj instanceof Map) {
            return mapToJson((Map<String, Object>) obj);
        } else if (obj instanceof Student) {
            return studentToJson((Student) obj);
        } else if (obj instanceof Admin) {
            return adminToJson((Admin) obj);
        } else if (obj instanceof Course) {
            return courseToJson((Course) obj);
        }
        return "{}";
    }

    private static String listToJson(List<?> list) {
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (Object item : list) {
            if (!first) sb.append(",");
            if (item instanceof Map) {
                sb.append(mapToJson((Map<String, Object>) item));
            } else if (item instanceof Student) {
                sb.append(studentToJson((Student) item));
            } else if (item instanceof Admin) {
                sb.append(adminToJson((Admin) item));
            } else if (item instanceof Course) {
                sb.append(courseToJson((Course) item));
            } else if (item instanceof String) {
                sb.append("\"").append(item).append("\"");
            } else if (item instanceof Number || item instanceof Boolean) {
                sb.append(item);
            } else {
                sb.append("null");
            }
            first = false;
        }
        sb.append("]");
        return sb.toString();
    }

    private static String mapToJson(Map<String, Object> map) {
        StringBuilder sb = new StringBuilder("{");
        boolean first = true;
        for (Map.Entry<String, Object> entry : map.entrySet()) {
            if (!first) sb.append(",");
            sb.append("\"").append(entry.getKey()).append("\":");
            Object value = entry.getValue();
            if (value instanceof String) {
                sb.append("\"").append(value).append("\"");
            } else if (value instanceof Number || value instanceof Boolean) {
                sb.append(value);
            } else if (value instanceof Map) {
                sb.append(mapToJson((Map<String, Object>) value));
            } else if (value instanceof Student) {
                sb.append(studentToJson((Student) value));
            } else if (value instanceof Admin) {
                sb.append(adminToJson((Admin) value));
            } else if (value instanceof Course) {
                sb.append(courseToJson((Course) value));
            } else {
                sb.append("null");
            }
            first = false;
        }
        sb.append("}");
        return sb.toString();
    }

    private static String studentToJson(Student s) {
        return "{\"student_id\":\"" + s.getStudent_id() + "\",\"username\":\"" + s.getUsername() +
               "\",\"contact\":\"" + s.getContact() + "\",\"password\":\"" + s.getPassword() +
               "\",\"role\":\"" + s.getRole() + "\"}";
    }

    private static String adminToJson(Admin a) {
        return "{\"admin_id\":\"" + a.getAdmin_id() + "\",\"username\":\"" + a.getUsername() +
               "\",\"contact\":\"" + a.getContact() + "\",\"password\":\"" + a.getPassword() +
               "\",\"role\":\"" + a.getRole() + "\"}";
    }

    private static String courseToJson(Course c) {
        return "{\"id\":" + c.getId() + ",\"c_id\":\"" + c.getC_id() + "\",\"name\":\"" + c.getName() +
               "\",\"credit\":" + c.getCredit() + ",\"time\":\"" + c.getTime() +
               "\",\"location\":\"" + c.getLocation() + "\"}";
    }

    //Simple JSON parsing methods (without Gson)
    private static Student parseStudent(String json) {
        Student s = new Student();
        s.setStudent_id(extractJsonString(json, "student_id"));
        s.setUsername(extractJsonString(json, "username"));
        s.setContact(extractJsonString(json, "contact"));
        s.setPassword(extractJsonString(json, "password"));
        return s;
    }

    private static Admin parseAdmin(String json) {
        Admin a = new Admin();
        a.setAdmin_id(extractJsonString(json, "admin_id"));
        a.setUsername(extractJsonString(json, "username"));
        a.setContact(extractJsonString(json, "contact"));
        a.setPassword(extractJsonString(json, "password"));
        return a;
    }

    private static Course parseCourse(String json) {
        Course c = new Course();
        c.setId(extractJsonInt(json, "id"));
        c.setC_id(extractJsonString(json, "c_id"));
        c.setName(extractJsonString(json, "name"));
        c.setCredit(extractJsonInt(json, "credit"));
        c.setTime(extractJsonString(json, "time"));
        c.setLocation(extractJsonString(json, "location"));
        return c;
    }

    private static String extractJsonString(String json, String key) {
        String pattern = "\"" + key + "\":\"";
        int start = json.indexOf(pattern);
        if (start == -1) return "";
        start += pattern.length();
        int end = json.indexOf("\"", start);
        return json.substring(start, end);
    }

    private static int extractJsonInt(String json, String key) {
        String pattern = "\"" + key + "\":";
        int start = json.indexOf(pattern);
        if (start == -1) return 0;
        start += pattern.length();
        int end = start;
        while (end < json.length() && Character.isDigit(json.charAt(end))) {
            end++;
        }
        try {
            return Integer.parseInt(json.substring(start, end));
        } catch (Exception e) {
            return 0;
        }
    }

    //student
    public static class Student {
        private String student_id;
        private String username;
        private String contact;
        private String password;
        private List<Course> selected;
        private String role = "student";

        public Student() {}

        public Student(String student_id, String username, String contact, String password, List<Course> selected, String role) {
            this.student_id = student_id;
            this.username = username;
            this.contact = contact;
            this.password = password;
            this.selected = selected;
            this.role = role;
        }

        //getters and setters
        public String getStudent_id() {
            return student_id;
        }
        public void setStudent_id(String student_id) {
            this.student_id = student_id;
        }
        public String getUsername() {
            return username;
        }
        public void setUsername(String username) {
            this.username = username;
        }
        public String getContact() {
            return contact;
        }
        public void setContact(String contact) {
            this.contact = contact;
        }
        public String getPassword() {
            return password;
        }
        public void setPassword(String password) {
            this.password = password;
        }
        public List<Course> getSelected() {
            return selected;
        }
        public void setSelected(List<Course> selected) {
            this.selected = selected;
        }
        public String getRole() {
            return role;
        }
        public void setRole(String role) {
            this.role = role;
        }
    }

    //admin
    public static class Admin {
        private String admin_id;
        private String username;
        private String contact;
        private String password;
        private String role = "admin";

        public Admin() {}

        public Admin(String admin_id, String username, String contact, String password, String role) {
            this.admin_id = admin_id;
            this.username = username;
            this.contact = contact;
            this.password = password;
            this.role = role;
        }

        //getters and setters
        public String getAdmin_id() {
            return admin_id;
        }
        public void setAdmin_id(String admin_id) {
            this.admin_id = admin_id;
        }
        public String getUsername() {
            return username;
        }
        public void setUsername(String username) {
            this.username = username;
        }
        public String getContact() {
            return contact;
        }
        public void setContact(String contact) {
            this.contact = contact;
        }
        public String getPassword() {
            return password;
        }
        public void setPassword(String password) {
            this.password = password;
        }
        public String getRole() {
            return role;
        }
        public void setRole(String role) {
            this.role = role;
        }
    }

    //course
    public static class Course {
        private int id;
        private String c_id;
        private String name;
        private int credit;
        private String time;
        private String location;

        public Course() {}

        public Course(int id, String c_id, String name, int credit, String time, String location) {
            this.id = id;
            this.c_id = c_id;
            this.name = name;
            this.credit = credit;
            this.time = time;
            this.location = location;
        }

        //getters and setters
        public int getId() {
            return id;
        }
        public void setId(int id) {
            this.id = id;
        }
        public String getC_id() {
            return c_id;
        }
        public void setC_id(String c_id) {
            this.c_id = c_id;
        }
        public String getName() {
            return name;
        }
        public void setName(String name) {
            this.name = name;
        }
        public int getCredit() {
            return credit;
        }
        public void setCredit(int credit) {
            this.credit = credit;
        }
        public String getTime() {
            return time;
        }
        public void setTime(String time) {
            this.time = time;
        }
        public String getLocation() {
            return location;
        }
        public void setLocation(String location) {
            this.location = location;
        }
    }

    //student signup
    public static Student signup(Student student) throws SQLException {
        Connection conn = null;
        PreparedStatement checkStmt = null;
        PreparedStatement insertStmt = null;
        ResultSet rs = null;
        
        try {
            conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
            
            // First check if student_id already exists
            String checkSql = "SELECT student_id FROM students WHERE student_id = ?";
            checkStmt = conn.prepareStatement(checkSql);
            checkStmt.setString(1, student.getStudent_id());
            rs = checkStmt.executeQuery();
            
            if (rs.next()) {
                throw new SQLException("Student ID " + student.getStudent_id() + " already exists. Please use YOUR own student ID.");
            }
            
            // If student_id doesn't exist, proceed with insertion
            String insertSql = "INSERT INTO students (student_id, username, contact, password) VALUES (?, ?, ?, ?)";
            insertStmt = conn.prepareStatement(insertSql, Statement.RETURN_GENERATED_KEYS);
            insertStmt.setString(1, student.getStudent_id());
            insertStmt.setString(2, student.getUsername());
            insertStmt.setString(3, student.getContact());
            insertStmt.setString(4, student.getPassword());
            
            int affectedRows = insertStmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Creating student failed, no rows affected.");
            }
            
            return student;
            
        } finally {
            if (rs != null) rs.close();
            if (checkStmt != null) checkStmt.close();
            if (insertStmt != null) insertStmt.close();
            if (conn != null) conn.close();
        }
    }

    //student login
    public static Map<String, Object> student_login(Student student) throws SQLException {
        Connection conn = null;
        PreparedStatement checkStmt = null;
        PreparedStatement loginStmt = null;
        ResultSet checkRs = null;
        ResultSet loginRs = null;
        
        try {
            conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
            
            // First check if student exists
            String checkSql = "SELECT * FROM students WHERE student_id = ?";
            checkStmt = conn.prepareStatement(checkSql);
            checkStmt.setString(1, student.getStudent_id());
            checkRs = checkStmt.executeQuery();

            if (!checkRs.next()) {
                return Map.of("success", false, "error", "Account does not exist. Please register first.");
            }

            // Student exists, now check password
            String loginSql = "SELECT * FROM students WHERE student_id = ? AND password = ?";
            loginStmt = conn.prepareStatement(loginSql);
            loginStmt.setString(1, student.getStudent_id());
            loginStmt.setString(2, student.getPassword());
            loginRs = loginStmt.executeQuery();

            if (loginRs.next()) {
                Student loggedStudent = new Student(
                    loginRs.getString("student_id"),
                    loginRs.getString("username"),
                    loginRs.getString("contact"),
                    loginRs.getString("password"),
                    null,
                    "student"
                );
                
                // Get student's course applications
                List<Map<String, Object>> courseStatus = getStudentCourses(student.getStudent_id());
                
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("student", loggedStudent);
                responseData.put("courseStatus", courseStatus);
                
                return Map.of("success", true, "data", responseData);
            } else {
                return Map.of("success", false, "error", "Wrong password");
            }
        } finally {
            //ensure all resources are closed
            if (loginRs != null) try { loginRs.close(); } catch (SQLException e) { }
            if (checkRs != null) try { checkRs.close(); } catch (SQLException e) { }
            if (loginStmt != null) try { loginStmt.close(); } catch (SQLException e) { }
            if (checkStmt != null) try { checkStmt.close(); } catch (SQLException e) { }
            if (conn != null) try { conn.close(); } catch (SQLException e) { }
        }
    }

    //admin login
    public static Map<String, Object> admin_login(Admin admin) throws SQLException {
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            // First check if admin exists
            String checkSql = "SELECT * FROM admins WHERE admin_id = ?";
            PreparedStatement checkStmt = conn.prepareStatement(checkSql);
            checkStmt.setString(1, admin.getAdmin_id());
            ResultSet checkRs = checkStmt.executeQuery();

            if (!checkRs.next()) {
                // Admin doesn't exist
                return Map.of("success", false, "error", "Account does not exist. Please contact administrator.");
            }

            // Admin exists, now check password
            String loginSql = "SELECT * FROM admins WHERE admin_id = ? AND password = ?";
            PreparedStatement loginStmt = conn.prepareStatement(loginSql);
            loginStmt.setString(1, admin.getAdmin_id());
            loginStmt.setString(2, admin.getPassword());
            ResultSet loginRs = loginStmt.executeQuery();

            if (loginRs.next()) {
                // Password correct
                Admin loggedAdmin = new Admin(
                    loginRs.getString("admin_id"),
                    loginRs.getString("username"),
                    loginRs.getString("contact"),
                    loginRs.getString("password"),
                    "admin"
                );
                
                // Get all pending requests
                List<Map<String, Object>> pendingRequests = getPendingRequests();
                
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("admin", loggedAdmin);
                responseData.put("pendingRequests", pendingRequests);
                
                return Map.of("success", true, "data", responseData);
            } else {
                // Password incorrect
                return Map.of("success", false, "error", "Wrong password");
            }
        }
    }

   //get student by student_id
   public static Student getStudentByStudentId(String student_id) throws SQLException {
        //select from student table
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "SELECT * FROM students WHERE student_id = ?";
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setString(1, student_id);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return new Student(rs.getString("student_id"), rs.getString("username"), rs.getString("contact"), rs.getString("password"), null, "student");
            }
            return null;
        }
    }

    //get admin by admin_id
    public static Admin getAdminByAdminId(String admin_id) throws SQLException {
        //select from admin table
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "SELECT * FROM admins WHERE admin_id = ?";
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setString(1, admin_id);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return new Admin(rs.getString("admin_id"), rs.getString("username"), rs.getString("contact"), rs.getString("password"), "admin");
            }
            return null;
        }
    }

    //get all courses
    public static List<Course> getAllCourses() throws SQLException {
        //select from course table
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "SELECT * FROM courses";
            PreparedStatement stmt = conn.prepareStatement(sql);
            ResultSet rs = stmt.executeQuery();
            List<Course> courses = new ArrayList<>();
            while (rs.next()) {
                courses.add(new Course(rs.getInt("id"), rs.getString("c_id"), rs.getString("name"), rs.getInt("credit"), rs.getString("time"), rs.getString("location")));
            }
            return courses;
        }
    }

    //add course
    public static Course addCourse(Course course) throws SQLException {
        //insert into course table
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "INSERT INTO courses (id, c_id, name, credit, time, location) VALUES (?, ?, ?, ?, ?, ?)";
            PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            stmt.setInt(1, course.getId());
            stmt.setString(2, course.getC_id());
            stmt.setString(3, course.getName());
            stmt.setInt(4, course.getCredit());
            stmt.setString(5, course.getTime());
            stmt.setString(6, course.getLocation());
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Creating course failed, no rows affected.");
            }
            return course;
        }
    }

    //edit course
    public static Course editCourse(Course course) throws SQLException {
        //update course table
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "UPDATE courses SET c_id = ?, name = ?, credit = ?, time = ?, location = ? WHERE id = ?";
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setString(1, course.getC_id());
            stmt.setString(2, course.getName());
            stmt.setInt(3, course.getCredit());
            stmt.setString(4, course.getTime());
            stmt.setString(5, course.getLocation());
            stmt.setInt(6, course.getId());
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Updating course failed, no rows affected.");
            }
            return course;
        }
    }

    //delete course
    public static void deleteCourse(String c_id) throws SQLException {
        //delete from course table and related course applications (cascade delete)
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            // Start transaction
            conn.setAutoCommit(false);
            
            try {
                // First delete all course applications for this course
                String deleteApplicationsSql = "DELETE FROM course_applications WHERE c_id = ?";
                PreparedStatement deleteAppStmt = conn.prepareStatement(deleteApplicationsSql);
                deleteAppStmt.setString(1, c_id);
                int applicationsDeleted = deleteAppStmt.executeUpdate();
                System.out.println("Deleted " + applicationsDeleted + " course applications for course: " + c_id);
                
                // Then delete the course itself
                String deleteCourseSql = "DELETE FROM courses WHERE c_id = ?";
                PreparedStatement deleteCourseStmt = conn.prepareStatement(deleteCourseSql);
                deleteCourseStmt.setString(1, c_id);
                int coursesDeleted = deleteCourseStmt.executeUpdate();
                
                if (coursesDeleted == 0) {
                    throw new SQLException("Deleting course failed, course not found: " + c_id);
                }
                
                // Commit transaction
                conn.commit();
                System.out.println("Successfully deleted course " + c_id + " and all related applications");
                
            } catch (SQLException e) {
                // Rollback transaction on error
                conn.rollback();
                throw e;
            }
        }
    }

    //add request
    public static void addRequest(String student_id, String c_id) throws SQLException {
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            //check if request exists
            String checkSql = "SELECT status FROM course_applications WHERE student_id = ? AND c_id = ?";
            PreparedStatement checkStmt = conn.prepareStatement(checkSql);
            checkStmt.setString(1, student_id);
            checkStmt.setString(2, c_id);
            ResultSet rs = checkStmt.executeQuery();

            if (rs.next()) {
                String status = rs.getString("status");
                if ("pending".equals(status) || "approved".equals(status)) {
                    throw new SQLException("Request already exists");
                }
                //if rejected, update to pending
                String updateSql = "UPDATE course_applications SET status = 'pending' WHERE student_id = ? AND c_id = ?";
                PreparedStatement updateStmt = conn.prepareStatement(updateSql);
                updateStmt.setString(1, student_id);
                updateStmt.setString(2, c_id);
                updateStmt.executeUpdate();
            } else {
                //check time conflict
                String conflictCourse = checkTimeConflict(conn, student_id, c_id);
                if (conflictCourse != null) {
                    throw new SQLException("Time conflict with course: " + conflictCourse);
                }

                //if no conflict, insert new request
                String insertSql = "INSERT INTO course_applications (student_id, c_id, status) VALUES (?, ?, 'pending')";
                PreparedStatement insertStmt = conn.prepareStatement(insertSql);
                insertStmt.setString(1, student_id);
                insertStmt.setString(2, c_id);
                insertStmt.executeUpdate();
            }
        }
    }

    //approve request
    public static void approveRequest(String student_id, String c_id) throws SQLException {
        //update request table
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "UPDATE course_applications SET status = ? WHERE student_id = ? AND c_id = ?";
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setString(1, "approved");
            stmt.setString(2, student_id);
            stmt.setString(3, c_id);
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Approving request failed, no rows affected.");
            }
        }
    }

    //reject request
    public static void rejectRequest(String student_id, String c_id) throws SQLException {
        //update request table
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "UPDATE course_applications SET status = ? WHERE student_id = ? AND c_id = ?";
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setString(1, "rejected");
            stmt.setString(2, student_id);
            stmt.setString(3, c_id);
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Rejecting request failed, no rows affected.");
            }
        }
    }

    //drop course
    public static void dropCourse(String student_id, String c_id) throws SQLException {
        Connection conn = null;
        PreparedStatement stmt = null;
        try {
            conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
            String sql = "DELETE FROM course_applications WHERE student_id = ? AND c_id = ?";
            stmt = conn.prepareStatement(sql);
            stmt.setString(1, student_id);
            stmt.setString(2, c_id);
            
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                System.out.println("No course found to drop for student_id: " + student_id + ", c_id: " + c_id);
            }
        } catch (SQLException e) {
            System.err.println("Error dropping course: " + e.getMessage());
            throw e;
        } finally {
            if (stmt != null) try { stmt.close(); } catch (SQLException e) { }
            if (conn != null) try { conn.close(); } catch (SQLException e) { }
        }
    }

    //update student
    public static void updateStudent(Student student) throws SQLException {
        Connection conn = null;
        PreparedStatement stmt = null;
        try {
            conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
            String sql = "UPDATE students SET username = ?, contact = ?, password = ? WHERE student_id = ?";
            stmt = conn.prepareStatement(sql);
            stmt.setString(1, student.getUsername());
            stmt.setString(2, student.getContact());
            stmt.setString(3, student.getPassword());
            stmt.setString(4, student.getStudent_id());
            
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Updating student failed, no student found with ID: " + student.getStudent_id());
            }
        } finally {
            if (stmt != null) try { stmt.close(); } catch (SQLException e) { }
            if (conn != null) try { conn.close(); } catch (SQLException e) { }
        }
    }

    //update admin
    public static void updateAdmin(Admin admin) throws SQLException {
        Connection conn = null;
        PreparedStatement stmt = null;
        try {
            conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);

            // Build dynamic SQL based on which fields are provided
            StringBuilder sql = new StringBuilder("UPDATE admins SET ");
            java.util.List<String> updates = new java.util.ArrayList<>();
            java.util.List<String> values = new java.util.ArrayList<>();

            if (admin.getUsername() != null && !admin.getUsername().isEmpty()) {
                updates.add("username = ?");
                values.add(admin.getUsername());
            }
            if (admin.getContact() != null && !admin.getContact().isEmpty()) {
                updates.add("contact = ?");
                values.add(admin.getContact());
            }
            if (admin.getPassword() != null && !admin.getPassword().isEmpty()) {
                updates.add("password = ?");
                values.add(admin.getPassword());
            }

            if (updates.isEmpty()) {
                throw new SQLException("No fields to update");
            }

            sql.append(String.join(", ", updates));
            sql.append(" WHERE admin_id = ?");
            values.add(admin.getAdmin_id());

            stmt = conn.prepareStatement(sql.toString());
            for (int i = 0; i < values.size(); i++) {
                stmt.setString(i + 1, values.get(i));
            }

            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Updating admin failed, no admin found with ID: " + admin.getAdmin_id());
            }
        } finally {
            if (stmt != null) try { stmt.close(); } catch (SQLException e) { }
            if (conn != null) try { conn.close(); } catch (SQLException e) { }
        }
    }

    //get pending requests
    public static List<Map<String, Object>> getPendingRequests() throws SQLException {
        Connection conn = null;
        PreparedStatement stmt = null;
        ResultSet rs = null;
        try {
            conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
            String sql = "SELECT ca.*, s.username as student_name, c.name as course_name " +
                        "FROM course_applications ca " +
                        "JOIN students s ON ca.student_id = s.student_id " +
                        "JOIN courses c ON ca.c_id = c.c_id " +
                        "WHERE ca.status = 'pending'";
            
            stmt = conn.prepareStatement(sql);
            rs = stmt.executeQuery();
            
            List<Map<String, Object>> requests = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> request = new HashMap<>();
                request.put("student_id", rs.getString("student_id"));
                request.put("student_name", rs.getString("student_name"));
                request.put("c_id", rs.getString("c_id"));
                request.put("course_name", rs.getString("course_name"));
                request.put("status", rs.getString("status"));
                requests.add(request);
            }
            return requests;
        } catch (SQLException e) {
            System.err.println("Error getting pending requests: " + e.getMessage());
            throw e;
        } finally {
            if (rs != null) try { rs.close(); } catch (SQLException e) { }
            if (stmt != null) try { stmt.close(); } catch (SQLException e) { }
            if (conn != null) try { conn.close(); } catch (SQLException e) { }
        }
    }

    //get student in selected course
    public static List<Student> getStudentInSelectedCourse(int course_id) throws SQLException {
        Connection conn = null;
        PreparedStatement stmt = null;
        ResultSet rs = null;
        try {
            conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);

            //use course_id to get c_id
            String getCidSql = "SELECT c_id FROM courses WHERE id = ?";
            stmt = conn.prepareStatement(getCidSql);
            stmt.setInt(1, course_id);
            rs = stmt.executeQuery();

            String c_id = null;
            if (rs.next()) {
                c_id = rs.getString("c_id");
            }
            rs.close();
            stmt.close();

            if (c_id == null) {
                return new ArrayList<>();
            }

            //get students in selected course
            String sql = "SELECT s.* FROM students s " +
                        "INNER JOIN course_applications ca ON s.student_id = ca.student_id " +
                        "WHERE ca.c_id = ? AND ca.status = 'approved'";
            stmt = conn.prepareStatement(sql);
            stmt.setString(1, c_id);
            rs = stmt.executeQuery();

            List<Student> students = new ArrayList<>();
            while (rs.next()) {
                students.add(new Student(
                    rs.getString("student_id"),
                    rs.getString("username"),
                    rs.getString("contact"),
                    rs.getString("password"),
                    null,
                    "student"
                ));
            }
            return students;
        } catch (SQLException e) {
            System.err.println("Error getting students in course: " + e.getMessage());
            throw e;
        } finally {
            if (rs != null) try { rs.close(); } catch (SQLException e) { }
            if (stmt != null) try { stmt.close(); } catch (SQLException e) { }
            if (conn != null) try { conn.close(); } catch (SQLException e) { }
        }
    }

    //get student's all courses
    public static List<Map<String, Object>> getStudentCourses(String student_id) throws SQLException {
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            String sql = "SELECT c.*, ca.status " +
                        "FROM courses c " +
                        "LEFT JOIN course_applications ca " +
                        "ON c.c_id = ca.c_id " +
                        "AND ca.student_id = ?";
            
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setString(1, student_id);
            ResultSet rs = stmt.executeQuery();
            
            List<Map<String, Object>> courses = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> course = new HashMap<>();
                course.put("id", rs.getInt("id"));
                course.put("c_id", rs.getString("c_id"));
                course.put("name", rs.getString("name"));
                course.put("credit", rs.getInt("credit"));
                course.put("time", rs.getString("time"));
                course.put("location", rs.getString("location"));
                course.put("status", rs.getString("status"));
                courses.add(course);
            }
            return courses;
        }
    }

    //check time conflict
    private static String checkTimeConflict(Connection conn, String student_id, String c_id) throws SQLException {
        //get new course time
        String newCourseTimeSql = "SELECT time, name FROM courses WHERE c_id = ?";
        PreparedStatement newCourseStmt = conn.prepareStatement(newCourseTimeSql);
        newCourseStmt.setString(1, c_id);
        ResultSet newCourseRs = newCourseStmt.executeQuery();

        if (!newCourseRs.next()) {
            return null; //course doesn't exist
        }

        String newCourseTime = newCourseRs.getString("time");
        if (newCourseTime == null || newCourseTime.trim().isEmpty()) {
            return null; //if new course has no time, no conflict
        }

        //get approved and pending courses (both can cause time conflicts)
        String existingCoursesSql = "SELECT c.c_id, c.name, c.time, ca.status FROM courses c " +
                                   "INNER JOIN course_applications ca ON c.c_id = ca.c_id " +
                                   "WHERE ca.student_id = ? AND (ca.status = 'approved' OR ca.status = 'pending')";
        PreparedStatement existingStmt = conn.prepareStatement(existingCoursesSql);
        existingStmt.setString(1, student_id);
        ResultSet existingRs = existingStmt.executeQuery();

        //check all approved and pending courses
        while (existingRs.next()) {
            String existingCourseTime = existingRs.getString("time");
            String existingCourseName = existingRs.getString("name");
            String existingCourseId = existingRs.getString("c_id");
            String status = existingRs.getString("status");

            if (existingCourseTime != null && !existingCourseTime.trim().isEmpty()) {
                if (hasTimeOverlap(newCourseTime, existingCourseTime)) {
                    return existingCourseName + " (" + existingCourseId + ") - " + status;
                }
            }
        }

        return null; //no conflict
    }

    //check if two time slots overlap
    //time format:
    // "Mon 10:00-12:00" or "Monday 10:00-12:00"
    // "Mon/Wed 10:00-12:00"
    // "Mon 10:00-12:00, Wed 14:00-16:00"
    private static boolean hasTimeOverlap(String time1, String time2) {
        if (time1 == null || time2 == null || time1.trim().isEmpty() || time2.trim().isEmpty()) {
            return false;
        }

        //parse time strings to time slots
        List<TimeSlot> slots1 = parseTimeSlots(time1);
        List<TimeSlot> slots2 = parseTimeSlots(time2);

        // check if any two time slots overlap
        for (TimeSlot slot1 : slots1) {
            for (TimeSlot slot2 : slots2) {
                if (slot1.overlapsWith(slot2)) {
                    return true;
                }
            }
        }

        return false;
    }

    //parse time string to time slots
    private static List<TimeSlot> parseTimeSlots(String timeStr) {
        List<TimeSlot> slots = new ArrayList<>();

        //split by comma
        String[] segments = timeStr.split(",");

        for (String segment : segments) {
            segment = segment.trim();

            // try format：Day(s) HH:MM-HH:MM
            //Mon 10:00-12:00 or Mon/Wed 10:00-12:00
            String[] parts = segment.split("\\s+");
            if (parts.length >= 2) {
                String dayPart = parts[0];
                String timePart = parts[parts.length - 1];

                //days
                String[] days = dayPart.split("/");

                //time
                String[] timeRange = timePart.split("-");
                if (timeRange.length == 2) {
                    int startMinutes = parseTimeToMinutes(timeRange[0].trim());
                    int endMinutes = parseTimeToMinutes(timeRange[1].trim());

                    if (startMinutes >= 0 && endMinutes >= 0) {
                        for (String day : days) {
                            slots.add(new TimeSlot(normalizeDay(day.trim()), startMinutes, endMinutes));
                        }
                    }
                }
            }
        }

        return slots;
    }

    //parse time string to minutes
    private static int parseTimeToMinutes(String time) {
        try {
            String[] parts = time.split(":");
            if (parts.length == 2) {
                int hours = Integer.parseInt(parts[0]);
                int minutes = Integer.parseInt(parts[1]);
                return hours * 60 + minutes;
            }
        } catch (NumberFormatException e) {
            //fail to parse
        }
        return -1;
    }

    //normalize day
    private static String normalizeDay(String day) {
        day = day.toLowerCase();
        if (day.startsWith("mon")) return "mon";
        if (day.startsWith("tue")) return "tue";
        if (day.startsWith("wed")) return "wed";
        if (day.startsWith("thu")) return "thu";
        if (day.startsWith("fri")) return "fri";
        if (day.startsWith("sat")) return "sat";
        if (day.startsWith("sun")) return "sun";
        return day;
    }

    //time slot
    static class TimeSlot {
        String day;
        int startMinutes;
        int endMinutes;

        TimeSlot(String day, int startMinutes, int endMinutes) {
            this.day = day;
            this.startMinutes = startMinutes;
            this.endMinutes = endMinutes;
        }

        boolean overlapsWith(TimeSlot other) {
            //check if same day
            if (!this.day.equals(other.day)) {
                return false;
            }

            // check if time overlap
            // one starts before the other ends and one ends after the other starts
            return this.startMinutes < other.endMinutes && this.endMinutes > other.startMinutes;
        }
    }
}
