import java.sql.*;

public class TestAdmin {
    public static void main(String[] args) {
        String DB_URL = "jdbc:mysql://localhost:3307/Course_Selection?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
        String DB_USER = "root";
        String DB_PASSWORD = "123456";
        
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            System.out.println("✓ MySQL Driver loaded");
            
            Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
            System.out.println("✓ Database connected");
            
            // Check if admins table exists and has data
            String sql = "SELECT * FROM admins";
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery(sql);
            
            System.out.println("\n=== Admins in database ===");
            boolean hasData = false;
            while (rs.next()) {
                hasData = true;
                System.out.println("Admin ID: " + rs.getString("admin_id"));
                System.out.println("Username: " + rs.getString("username"));
                System.out.println("Password: " + rs.getString("password"));
                System.out.println("---");
            }
            
            if (!hasData) {
                System.out.println("❌ No admins found in database!");
                System.out.println("\nInserting test admin...");
                String insertSql = "INSERT INTO admins (admin_id, username, contact, password) VALUES (?, ?, ?, ?)";
                PreparedStatement pstmt = conn.prepareStatement(insertSql);
                pstmt.setString(1, "ADM001");
                pstmt.setString(2, "admin");
                pstmt.setString(3, "admin@example.com");
                pstmt.setString(4, "1234");
                pstmt.executeUpdate();
                System.out.println("✓ Test admin inserted: ADM001 / 1234");
            }
            
            conn.close();
        } catch (Exception e) {
            System.out.println("❌ Error: " + e.getMessage());
            e.printStackTrace();
        }
    }
}

