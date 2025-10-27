import java.sql.*;

public class TestConnection {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3307/courseselect?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
        String user = "root";
        String password = "123456";

        try {
            // Try to load the driver
            Class.forName("com.mysql.cj.jdbc.Driver");
            System.out.println("✓ MySQL JDBC Driver loaded successfully");
        } catch (ClassNotFoundException e) {
            System.out.println("✗ MySQL JDBC Driver not found");
            System.out.println("  Error: " + e.getMessage());
            System.out.println("\n  Please download mysql-connector-java-8.0.33.jar and place it in the current directory");
            System.out.println("  Then run: java -cp .:mysql-connector-java-8.0.33.jar TestConnection");
            return;
        }

        try {
            System.out.println("\nAttempting to connect to: " + url);
            Connection conn = DriverManager.getConnection(url, user, password);
            System.out.println("✓ Connection successful!");
            
            // Test query
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery("SELECT 1");
            if (rs.next()) {
                System.out.println("✓ Database query successful!");
            }
            
            conn.close();
        } catch (SQLException e) {
            System.out.println("✗ Connection failed");
            System.out.println("  Error: " + e.getMessage());
            System.out.println("\n  Possible causes:");
            System.out.println("  1. MySQL server is not running on port 3307");
            System.out.println("  2. Database 'courseselect' does not exist");
            System.out.println("  3. Username/password is incorrect");
        }
    }
}

