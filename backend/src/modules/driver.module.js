import sqlDB from "../DB/sqlDB.js";

export const registerDriver = async (req, res) => {
  try {
    const { name, nameEN, Customercode, companyIds } = req.body;
    
    const [existing] = await sqlDB.execute("SELECT id FROM drivers WHERE Customercode = ?", [Customercode]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Driver already exists" });
    }

    const [result] = await sqlDB.execute(
      "INSERT INTO drivers (name, nameEN, Customercode) VALUES (?, ?, ?)",
      [name, nameEN, Customercode]
    );

    const driverId = result.insertId;

    if (companyIds && companyIds.length > 0) {
      const companyValues = companyIds.map(companyId => [driverId, companyId]);
      await sqlDB.query(
        "INSERT INTO driver_companies (driverId, companyId) VALUES ?",
        [companyValues]
      );
    }

    res.status(201).json({ message: "Driver created successfully" });
  } catch (error) {
    console.error(`register driver error:`, error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const getDrivers = async (req, res) => {
  try {
    const [drivers] = await sqlDB.execute("SELECT id, name, nameEN, Customercode FROM drivers");
    
    for (let driver of drivers) {
      const [companies] = await sqlDB.execute(
        `SELECT c.id, c.Name FROM companies c JOIN driver_companies dc ON c.id = dc.companyId WHERE dc.driverId = ?`,
        [driver.id]
      );
      driver.companies = companies;
    }

    res.status(200).json({ message: "Drivers found successfully", drivers });
  } catch (error) {
    console.error(`get drivers error:`, error);
    if (error?.code === "ETIMEDOUT" || error?.code === "ENETUNREACH") {
      if (process.env.DEV_FALLBACK === "1") {
        return res.status(200).json({ message: "Dev fallback: no DB connection", drivers: [] });
      }
      return res.status(503).json({ message: "Database connection timed out. Please try again later." });
    }
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const updateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nameEN, Customercode, companyIds } = req.body;

    await sqlDB.execute(
      "UPDATE drivers SET name = ?, nameEN = ?, Customercode = ? WHERE id = ?",
      [name, nameEN, Customercode, id]
    );

    // Update driver_companies table
    await sqlDB.execute("DELETE FROM driver_companies WHERE driverId = ?", [id]);
    if (companyIds && companyIds.length > 0) {
      const companyValues = companyIds.map(companyId => [id, companyId]);
      await sqlDB.query(
        "INSERT INTO driver_companies (driverId, companyId) VALUES ?",
        [companyValues]
      );
    }

    res.status(200).json({ message: "Driver updated successfully" });
  } catch (error) {
    console.error(`update driver error:`, error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const deleteDriver = async (req, res) => {
  try {
    const { id } = req.params;
    // The ON DELETE CASCADE in driver_companies table will handle deletion of related entries
    await sqlDB.execute("DELETE FROM drivers WHERE id = ?", [id]);
    res.status(200).json({ message: "Driver deleted successfully" });
  } catch (error) {
    console.error(`delete driver error:`, error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};
