import "dotenv/config";
import sqlDB from "./src/DB/sqlDB.js";

const seedAllData = async () => {
  try {
    const connection = await sqlDB.getConnection();
    console.log("Seeding companies, drivers, and lines into SQL...");

    // 1. Seed Drivers
    const drivers = [
      { name: "محمد جابر", nameEN: "Mohamed Gaber", Customercode: "DRV001" },
      { name: "محمود حسن", nameEN: "Mahmoud Hassan", Customercode: "DRV002" },
      { name: "علي إبراهيم", nameEN: "Ali Ibrahim", Customercode: "DRV003" }
    ];

    for (const drv of drivers) {
      const [drvCheck] = await connection.execute("SELECT id FROM drivers WHERE Customercode = ?", [drv.Customercode]);
      if (drvCheck.length === 0) {
        await connection.execute(
          "INSERT INTO drivers (name, nameEN, Customercode) VALUES (?, ?, ?)",
          [drv.name, drv.nameEN, drv.Customercode]
        );
        console.log(`Driver ${drv.name} created successfully`);
      }
    }

    // 2. Seed Companies
    const companies = [
      { Name: "شركة النيل للتجارة", NameEN: "Nile Trading Co", TaxRegistration: "TR-12345", Customercode: "COMP001", isActive: true },
      { Name: "المصرية للخدمات اللوجستية", NameEN: "Egyptian Logistics", TaxRegistration: "TR-67890", Customercode: "COMP002", isActive: true }
    ];

    for (const comp of companies) {
      const [compCheck] = await connection.execute("SELECT id FROM companies WHERE Customercode = ?", [comp.Customercode]);
      let companyId;
      
      if (compCheck.length === 0) {
        const [result] = await connection.execute(
          "INSERT INTO companies (Name, NameEN, TaxRegistration, Customercode, isActive) VALUES (?, ?, ?, ?, ?)",
          [comp.Name, comp.NameEN, comp.TaxRegistration, comp.Customercode, comp.isActive]
        );
        companyId = result.insertId;
        console.log(`Company ${comp.Name} created successfully`);
      } else {
        companyId = compCheck[0].id;
        console.log(`Company ${comp.Name} already exists`);
      }

      // 3. Seed Company Lines for each company
      const lines = comp.Customercode === "COMP001" ? [
        { Name: "خط القاهرة - الإسكندرية", TotalShifts: 10, Deductions: 0, Overtime: 5, Total: 15 },
        { Name: "خط أكتوبر - الجيزة", TotalShifts: 8, Deductions: 2, Overtime: 0, Total: 6 }
      ] : [
        { Name: "خط السويس - بورسعيد", TotalShifts: 12, Deductions: 1, Overtime: 3, Total: 14 }
      ];

      for (const line of lines) {
        const [lineCheck] = await connection.execute(
          "SELECT id FROM company_lines WHERE companyId = ? AND Name = ?",
          [companyId, line.Name]
        );
        
        if (lineCheck.length === 0) {
          await connection.execute(
            "INSERT INTO company_lines (companyId, Name, TotalShifts, Deductions, Overtime, Total) VALUES (?, ?, ?, ?, ?, ?)",
            [companyId, line.Name, line.TotalShifts, line.Deductions, line.Overtime, line.Total]
          );
          console.log(`Line ${line.Name} added to ${comp.Name}`);
        }
      }
    }

    console.log("Seeding completed successfully");
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error.message);
    process.exit(1);
  }
};

seedAllData();
