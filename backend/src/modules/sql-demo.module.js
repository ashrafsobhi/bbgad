import sqlDB from "../DB/sqlDB.js";

export const getSQLDrivers = async (req, res) => {
  try {
    const [rows] = await sqlDB.query("SELECT * FROM drivers");
    res.status(200).json({
      message: "Drivers fetched from SQL successfully",
      data: rows,
    });
  } catch (error) {
    console.error("SQL query error:", error.message);
    res.status(500).json({ message: "Error fetching data from SQL" });
  }
};

export const addSQLDriver = async (req, res) => {
  try {
    const { name, nameEN, Customercode } = req.body;
    const [result] = await sqlDB.execute(
      "INSERT INTO drivers (name, nameEN, Customercode) VALUES (?, ?, ?)",
      [name, nameEN, Customercode]
    );
    res.status(201).json({
      message: "Driver added to SQL successfully",
      driverId: result.insertId,
    });
  } catch (error) {
    console.error("SQL insert error:", error.message);
    res.status(500).json({ message: "Error adding driver to SQL" });
  }
};
