import sqlDB from "./sqlDB.js";

export const initSQL = async () => {
  try {
    const connection = await sqlDB.getConnection();
    console.log("Initializing SQL tables...");

    // Create Drivers Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS drivers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        nameEN VARCHAR(255) NOT NULL,
        Customercode VARCHAR(100) NOT NULL UNIQUE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create Companies Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        Name VARCHAR(255) NOT NULL,
        NameEN VARCHAR(255) NOT NULL,
        TaxRegistration VARCHAR(100) NOT NULL UNIQUE,
        Customercode VARCHAR(100) NOT NULL UNIQUE,
        isActive BOOLEAN DEFAULT FALSE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create Company Lines Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS company_lines (
        id INT AUTO_INCREMENT PRIMARY KEY,
        companyId INT NOT NULL,
        Name VARCHAR(255) NOT NULL,
        TotalShifts INT DEFAULT 0,
        Deductions INT DEFAULT 0,
        Overtime INT DEFAULT 0,
        Total INT DEFAULT 0,
        FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE
      )
    `);

    // Create Employees Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS employees (
        id INT AUTO_INCREMENT PRIMARY KEY,
        FullName VARCHAR(255) NOT NULL,
        NationalIDNumber VARCHAR(100) NOT NULL UNIQUE,
        EmployeeCode VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'employee',
        PersonalInformation JSON,
        Address JSON,
        EducationalQualifications JSON,
        JobInformation JSON,
        WorkSchedule JSON,
        Accounts JSON,
        Contacts JSON,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create Driver-Companies Join Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS driver_companies (
        driverId INT NOT NULL,
        companyId INT NOT NULL,
        PRIMARY KEY (driverId, companyId),
        FOREIGN KEY (driverId) REFERENCES drivers(id) ON DELETE CASCADE,
        FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE
      )
    `);

    // Create BlackList Tokens Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS black_list_tokens (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tokenId VARCHAR(255) NOT NULL UNIQUE,
        expiresAt VARCHAR(255) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create Registration Master Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS registration_master (
        id INT AUTO_INCREMENT PRIMARY KEY,
        companyId INT NOT NULL,
        month INT NOT NULL,
        year INT NOT NULL,
        driverId INT NOT NULL,
        line VARCHAR(255),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
        FOREIGN KEY (driverId) REFERENCES drivers(id) ON DELETE CASCADE,
        UNIQUE KEY unique_registration (companyId, month, year, driverId, line)
      )
    `);

    // Create Registration Days Details Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS registration_days_details (
        id INT AUTO_INCREMENT PRIMARY KEY,
        masterId INT NOT NULL,
        dayNumber INT NOT NULL,
        checkin BOOLEAN DEFAULT FALSE,
        checkout BOOLEAN DEFAULT FALSE,
        note TEXT,
        FOREIGN KEY (masterId) REFERENCES registration_master(id) ON DELETE CASCADE,
        UNIQUE KEY unique_day (masterId, dayNumber)
      )
    `);

    // Create Registration Actions Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS registration_actions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        dayDetailId INT NOT NULL,
        type ENUM('extra', 'deduction', 'advance', 'cover') NOT NULL,
        amount DECIMAL(10, 2) DEFAULT 0,
        reason TEXT,
        FOREIGN KEY (dayDetailId) REFERENCES registration_days_details(id) ON DELETE CASCADE
      )
    `);

    console.log("SQL Tables initialized successfully");
    connection.release();
  } catch (error) {
    console.error("Error initializing SQL tables:", error.message);
  }
};
