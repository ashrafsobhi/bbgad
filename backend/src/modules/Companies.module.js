import sqlDB from "../DB/sqlDB.js";

export const registerCompany = async (req, res) => {
  try {
    const { Name, NameEN, TaxRegistration, Customercode } = req.body;
    
    const [existing] = await sqlDB.execute(
      "SELECT id FROM companies WHERE TaxRegistration = ? OR Customercode = ?",
      [TaxRegistration, Customercode]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: "Company already exists" });
    }

    await sqlDB.execute(
      "INSERT INTO companies (Name, NameEN, TaxRegistration, Customercode) VALUES (?, ?, ?, ?)",
      [Name, NameEN, TaxRegistration, Customercode]
    );

    res.status(201).json({ message: "Company created successfully" });
  } catch (error) {
    console.error(`register company error:`, error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const getCompanies = async (req, res) => {
  try {
    const [companies] = await sqlDB.execute("SELECT id, Name, NameEN, TaxRegistration, Customercode, isActive FROM companies");
    
    // Get lines for each company
    for (let company of companies) {
      const [lines] = await sqlDB.execute("SELECT * FROM company_lines WHERE companyId = ?", [company.id]);
      company.lines = lines;
    }

    res.status(200).json({ message: "Companies found successfully", companies });
  } catch (error) {
    console.error(`get companies error:`, error);
    if (error?.code === "ETIMEDOUT" || error?.code === "ENETUNREACH") {
      if (process.env.DEV_FALLBACK === "1") {
        return res.status(200).json({ message: "Dev fallback: no DB connection", companies: [] });
      }
      return res.status(503).json({ message: "Database connection timed out. Please try again later." });
    }
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { Name, NameEN, TaxRegistration, Customercode, isActive } = req.body;

    const [rows] = await sqlDB.execute("SELECT * FROM companies WHERE id = ?", [id]);
    const company = rows[0];

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    // If Name/NameEN etc are provided, update them. If only isActive is provided (for toggle), update that.
    await sqlDB.execute(
      "UPDATE companies SET Name = ?, NameEN = ?, TaxRegistration = ?, Customercode = ?, isActive = ? WHERE id = ?",
      [
        Name || company.Name,
        NameEN || company.NameEN,
        TaxRegistration || company.TaxRegistration,
        Customercode || company.Customercode,
        isActive !== undefined ? isActive : company.isActive,
        id
      ]
    );

    res.status(200).json({
      message: "Company updated successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    await sqlDB.execute("DELETE FROM companies WHERE id = ?", [id]);
    res.status(200).json({ message: "Company deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const addLineCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { line } = req.body;

    const [rows] = await sqlDB.execute("SELECT id FROM companies WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Company not found" });
    }

    await sqlDB.execute(
      "INSERT INTO company_lines (companyId, Name, TotalShifts, Deductions, Overtime, Total) VALUES (?, ?, ?, ?, ?, ?)",
      [id, line.Name, line.TotalShifts || 0, line.Deductions || 0, line.Overtime || 0, line.Total || 0]
    );

    res.status(200).json({ message: "Company lines updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};
