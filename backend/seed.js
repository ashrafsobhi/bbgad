import "dotenv/config";
import sqlDB from "./src/DB/sqlDB.js";

const seedData = async () => {
  try {
    const connection = await sqlDB.getConnection();
    console.log("Seeding data into SQL...");

    // 1. Add Admin Employee
    const adminData = {
      FullName: "مدير النظام",
      NationalIDNumber: "10000000000001",
      EmployeeCode: "ADM001",
      email: "admin@gad.com",
      password: "adminPassword123",
      role: "admin",
      PersonalInformation: JSON.stringify({ FullName: "مدير النظام", Gender: "ذكر", Nationality: "مصري" }),
      JobInformation: JSON.stringify({ EmployeeCode: "ADM001", role: "admin", Department: "الادارة العليا" }),
      WorkSchedule: JSON.stringify({ AnnualLeave: "21", StartTime: "09:00", EndTime: "17:00" }),
      Accounts: JSON.stringify({ SocialInsuranceNumber: "123456", Salary: "10000" })
    };

    const [adminCheck] = await connection.execute("SELECT id FROM employees WHERE email = ?", [adminData.email]);
    if (adminCheck.length === 0) {
      await connection.execute(`
        INSERT INTO employees (FullName, NationalIDNumber, EmployeeCode, email, password, role, PersonalInformation, JobInformation, WorkSchedule, Accounts)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        adminData.FullName, adminData.NationalIDNumber, adminData.EmployeeCode, adminData.email, 
        adminData.password, adminData.role, adminData.PersonalInformation, adminData.JobInformation, 
        adminData.WorkSchedule, adminData.Accounts
      ]);
      console.log("Admin created successfully");
    } else {
      console.log("Admin already exists");
    }

    // 2. Add Regular Employees
    const employees = [
      {
        FullName: "أحمد محمد علي",
        NationalIDNumber: "20000000000001",
        EmployeeCode: "EMP001",
        email: "ahmed@gad.com",
        password: "employeePassword123",
        role: "employee",
        PersonalInformation: JSON.stringify({ FullName: "أحمد محمد علي", Gender: "ذكر", Nationality: "مصري" }),
        JobInformation: JSON.stringify({ EmployeeCode: "EMP001", role: "employee", Department: "التشغيل" }),
        WorkSchedule: JSON.stringify({ AnnualLeave: "15", StartTime: "08:00", EndTime: "16:00" }),
        Accounts: JSON.stringify({ SocialInsuranceNumber: "789012", Salary: "5000" })
      },
      {
        FullName: "سارة محمود حسن",
        NationalIDNumber: "20000000000002",
        EmployeeCode: "EMP002",
        email: "sara@gad.com",
        password: "employeePassword123",
        role: "employee",
        PersonalInformation: JSON.stringify({ FullName: "سارة محمود حسن", Gender: "أنثى", Nationality: "مصرية" }),
        JobInformation: JSON.stringify({ EmployeeCode: "EMP002", role: "employee", Department: "الحسابات" }),
        WorkSchedule: JSON.stringify({ AnnualLeave: "15", StartTime: "08:00", EndTime: "16:00" }),
        Accounts: JSON.stringify({ SocialInsuranceNumber: "345678", Salary: "5500" })
      }
    ];

    for (const emp of employees) {
      const [empCheck] = await connection.execute("SELECT id FROM employees WHERE email = ?", [emp.email]);
      if (empCheck.length === 0) {
        await connection.execute(`
          INSERT INTO employees (FullName, NationalIDNumber, EmployeeCode, email, password, role, PersonalInformation, JobInformation, WorkSchedule, Accounts)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          emp.FullName, emp.NationalIDNumber, emp.EmployeeCode, emp.email, 
          emp.password, emp.role, emp.PersonalInformation, emp.JobInformation, 
          emp.WorkSchedule, emp.Accounts
        ]);
        console.log(`Employee ${emp.FullName} created successfully`);
      } else {
        console.log(`Employee ${emp.FullName} already exists`);
      }
    }

    console.log("Seeding completed");
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error.message);
    process.exit(1);
  }
};

seedData();
