import sqlDB from "../DB/sqlDB.js";

export const saveRegistration = async (req, res) => {
  try {
    const { companyId, month, year, drivers } = req.body;

    if (!companyId || !month || !year || !Array.isArray(drivers)) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const connection = await sqlDB.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Delete existing records (cascade handles details/actions)
      await connection.execute(
        "DELETE FROM registration_master WHERE companyId = ? AND month = ? AND year = ?",
        [companyId, month, year]
      );

      // 2. Process each driver
      for (const driver of drivers) {
        let driverId = driver.driverId;
        if (!driverId && driver.name) {
          const [rows] = await connection.execute("SELECT id FROM drivers WHERE name = ?", [driver.name]);
          if (rows.length > 0) driverId = rows[0].id;
        }

        if (!driverId) continue;

        // Insert Master
        const [masterResult] = await connection.execute(
          `INSERT INTO registration_master (companyId, month, year, driverId, line) VALUES (?, ?, ?, ?, ?)`,
          [companyId, month, year, driverId, driver.line || ""]
        );
        const masterId = masterResult.insertId;

        // Insert Day Details
        if (Array.isArray(driver.daysData)) {
          for (let i = 0; i < driver.daysData.length; i++) {
            const day = driver.daysData[i];
            const dayNumber = i + 1;

            const [dayResult] = await connection.execute(
              `INSERT INTO registration_days_details (masterId, dayNumber, checkin, checkout, note) VALUES (?, ?, ?, ?, ?)`,
              [masterId, dayNumber, day.checkin || false, day.checkout || false, day.note || null]
            );
            const dayDetailId = dayResult.insertId;

            // Insert Actions
            if (Array.isArray(day.actions)) {
              for (const action of day.actions) {
                await connection.execute(
                  `INSERT INTO registration_actions (dayDetailId, type, amount, reason) VALUES (?, ?, ?, ?)`,
                  [dayDetailId, action.type, action.amount || 0, action.reason || ""]
                );
              }
            }
          }
        }
      }

      await connection.commit();
      res.status(200).json({ message: "Registration saved successfully" });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Save registration error:", error);
    if (error?.code === "ETIMEDOUT" || error?.code === "ENETUNREACH") {
      return res
        .status(503)
        .json({ message: "Database connection timed out. Please try again later." });
    }
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
};

export const getRegistration = async (req, res) => {
  try {
    const { companyId, month, year } = req.query;

    if (!companyId || !month || !year) {
      return res.status(400).json({ message: "Missing required parameters" });
    }

    // 1. Get Master Records
    const [masters] = await sqlDB.execute(
      `SELECT rm.*, d.name as driverName 
       FROM registration_master rm
       JOIN drivers d ON rm.driverId = d.id
       WHERE rm.companyId = ? AND rm.month = ? AND rm.year = ?`,
      [companyId, month, year]
    );

    const formattedDrivers = [];

    for (const master of masters) {
      // 2. Get Details for each master
      const [details] = await sqlDB.execute(
        `SELECT * FROM registration_days_details WHERE masterId = ? ORDER BY dayNumber ASC`,
        [master.id]
      );

      const daysData = [];
      for (const detail of details) {
        // 3. Get Actions for each detail
        const [actions] = await sqlDB.execute(
          `SELECT type, amount, reason FROM registration_actions WHERE dayDetailId = ?`,
          [detail.id]
        );

        daysData.push({
          checkin: !!detail.checkin,
          checkout: !!detail.checkout,
          note: detail.note || "",
          actions: actions.map(a => ({
            type: a.type,
            amount: parseFloat(a.amount) || 0,
            reason: a.reason || ""
          }))
        });
      }

      formattedDrivers.push({
        id: master.id,
        driverId: master.driverId,
        name: master.driverName,
        line: master.line,
        daysData: daysData
      });
    }

    res.status(200).json({ drivers: formattedDrivers });
  } catch (error) {
    console.error("Get registration error:", error);
    if (error?.code === "ETIMEDOUT" || error?.code === "ENETUNREACH") {
      if (process.env.DEV_FALLBACK === "1") {
        return res.status(200).json({ drivers: [] });
      }
      return res.status(503).json({ message: "Database connection timed out. Please try again later." });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    await sqlDB.execute("DELETE FROM registration_master WHERE id = ?", [id]);
    res.status(200).json({ message: "Registration deleted successfully" });
  } catch (error) {
    console.error("Delete registration error:", error);
    res.status(500).json({ message: error.message });
  }
};
