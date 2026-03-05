import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import sqlDB from "../DB/sqlDB.js";

export const registerEmployee = async (req, res) => {
  try {
    const { Account, JobInformation, PersonalInformation, Address, EducationalQualifications, WorkSchedule, Accounts, Contacts } = req.body;
    const email = Account?.email?.toLowerCase();
    const code = JobInformation?.EmployeeCode;
    const fullName = PersonalInformation?.FullName;
    const nationalId = PersonalInformation?.NationalIDNumber;
    const password = Account?.password;

    if (!email || !code || !fullName || !nationalId || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const [existingEmail] = await sqlDB.execute("SELECT id FROM employees WHERE email = ?", [email]);
    if (existingEmail.length > 0) {
      return res.status(409).json({ message: "Employee email already exists" });
    }

    const [existingCode] = await sqlDB.execute("SELECT id FROM employees WHERE EmployeeCode = ?", [code]);
    if (existingCode.length > 0) {
      return res.status(409).json({ message: "Employee code already exists" });
    }

    const [existingNationalId] = await sqlDB.execute("SELECT id FROM employees WHERE NationalIDNumber = ?", [nationalId]);
    if (existingNationalId.length > 0) {
      return res.status(409).json({ message: "National ID already exists" });
    }

    const query = `
      INSERT INTO employees (
        FullName, NationalIDNumber, EmployeeCode, email, password, role,
        PersonalInformation, Address, EducationalQualifications, JobInformation, WorkSchedule, Accounts, Contacts
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await sqlDB.execute(query, [
      fullName,
      nationalId,
      code,
      email,
      password,
      JobInformation?.role || 'employee',
      JSON.stringify(PersonalInformation),
      JSON.stringify(Address),
      JSON.stringify(EducationalQualifications),
      JSON.stringify(JobInformation),
      JSON.stringify(WorkSchedule),
      JSON.stringify(Accounts),
      JSON.stringify(Contacts)
    ]);

    res.status(201).json({ message: "Employee created successfully" });
  } catch (error) {
    console.error(`register employee error:`, error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const login = async (req, res) => {
  try {
    let { email, password } = req.body;
    email = email.toLowerCase();

    const [rows] = await sqlDB.execute("SELECT * FROM employees WHERE email = ?", [email]);
    const employee = rows[0];

    if (!employee || employee.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const accessToken = jwt.sign(
      { id: employee.id },
      process.env.JWT_SECRET_LOGIN,
      { expiresIn: "10m", jwtid: uuidv4() },
    );
    const refreshToken = jwt.sign(
      { id: employee.id },
      process.env.JWT_SECRET_REFRESH,
      { expiresIn: "8h", jwtid: uuidv4() },
    );

    return res.status(200).json({ message: "Login successfully", accessToken, refreshToken });
  } catch (error) {
    console.error(`login error:`, error);
    return res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const getProfile = async (req, res) => {
  try {
    const { accesstoken } = req.headers;
    const accessTokenData = jwt.verify(accesstoken, process.env.JWT_SECRET_LOGIN);

    const [rows] = await sqlDB.execute("SELECT * FROM employees WHERE id = ?", [accessTokenData.id]);
    const employee = rows[0];

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // WorkSchedule and JobInformation are stored as JSON strings or objects depending on driver
    const jobInfo = typeof employee.JobInformation === 'string' ? JSON.parse(employee.JobInformation) : employee.JobInformation;
    const workSchedule = typeof employee.WorkSchedule === 'string' ? JSON.parse(employee.WorkSchedule) : employee.WorkSchedule;

    if (employee.role === "admin") {
      const [allEmployees] = await sqlDB.execute("SELECT id, FullName, NationalIDNumber, EmployeeCode, email, role, JobInformation, WorkSchedule FROM employees");
      
      return res.status(200).json({
        message: "Employee found successfully",
        employee: {
          ...employee,
          AnnualLeave: workSchedule?.AnnualLeave,
          data: allEmployees.map(emp => ({
            ...emp,
            JobInformation: typeof emp.JobInformation === 'string' ? JSON.parse(emp.JobInformation) : emp.JobInformation,
            WorkSchedule: typeof emp.WorkSchedule === 'string' ? JSON.parse(emp.WorkSchedule) : emp.WorkSchedule
          }))
        },
      });
    } else {
      res.status(200).json({
        message: "Employee found successfully",
        employee: {
          ...employee,
          AnnualLeave: workSchedule?.AnnualLeave,
        },
      });
    }
  } catch (error) {
    console.error(`getProfile error:`, error);
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "access token expired" });
    } else {
      return res.status(500).json({ message: error.message, stack: error.stack });
    }
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { FullName, NationalIDNumber, EmployeeCode, email, password, role, PersonalInformation, Address, EducationalQualifications, JobInformation, WorkSchedule, Accounts, Contacts } = req.body;

    const [rows] = await sqlDB.execute("SELECT * FROM employees WHERE id = ?", [id]);
    const employee = rows[0];

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const query = `
      UPDATE employees SET 
        FullName = ?, NationalIDNumber = ?, EmployeeCode = ?, email = ?, password = ?, role = ?,
        PersonalInformation = ?, Address = ?, EducationalQualifications = ?, JobInformation = ?, WorkSchedule = ?, Accounts = ?, Contacts = ?
      WHERE id = ?
    `;

    await sqlDB.execute(query, [
      FullName || employee.FullName,
      NationalIDNumber || employee.NationalIDNumber,
      EmployeeCode || employee.EmployeeCode,
      (email || employee.email).toLowerCase(),
      password || employee.password,
      role || employee.role,
      JSON.stringify(PersonalInformation || JSON.parse(employee.PersonalInformation || '{}')),
      JSON.stringify(Address || JSON.parse(employee.Address || '{}')),
      JSON.stringify(EducationalQualifications || JSON.parse(employee.EducationalQualifications || '{}')),
      JSON.stringify(JobInformation || JSON.parse(employee.JobInformation || '{}')),
      JSON.stringify(WorkSchedule || JSON.parse(employee.WorkSchedule || '{}')),
      JSON.stringify(Accounts || JSON.parse(employee.Accounts || '{}')),
      JSON.stringify(Contacts || JSON.parse(employee.Contacts || '{}')),
      id
    ]);

    res.status(200).json({ message: "Employee updated successfully" });
  } catch (error) {
    console.error(`updateEmployee error:`, error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    await sqlDB.execute("DELETE FROM employees WHERE id = ?", [id]);
    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    console.error(`deleteEmployee error:`, error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: "not authorized refresh token" });
    }
    const refreshTokenData = jwt.verify(refreshToken, process.env.JWT_SECRET_REFRESH);
    
    const accessToken = jwt.sign(
      { id: refreshTokenData.id },
      process.env.JWT_SECRET_LOGIN,
      { expiresIn: "10m", jwtid: uuidv4() },
    );

    return res.status(200).json({ message: "Login successfully", accessToken });
  } catch (error) {
    console.error(`refreshToken error:`, error);
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "refresh token expired" });
    } else {
      return res.status(500).json({ message: error.message, stack: error.stack });
    }
  }
};

export const logout = async (req, res) => {
  try {
    const { refreshToken, accessToken } = req.body;
    if (!refreshToken || !accessToken) {
      return res.status(401).json({ message: "not authorized tokens" });
    }
    const refreshTokenData = jwt.verify(refreshToken, process.env.JWT_SECRET_REFRESH);
    const accessTokenData = jwt.verify(accessToken, process.env.JWT_SECRET_LOGIN);

    await sqlDB.execute("INSERT INTO black_list_tokens (tokenId, expiresAt) VALUES (?, ?), (?, ?)", [
      refreshTokenData.jti, refreshTokenData.exp.toString(),
      accessTokenData.jti, accessTokenData.exp.toString()
    ]);

    return res.status(200).json({ message: "Logout successfully" });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "token expired" });
    } else {
      return res.status(500).json({ message: error.message, stack: error.stack });
    }
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email, SocialInsuranceNumber, password, confirmPassword } = req.body;
    
    const [rows] = await sqlDB.execute("SELECT * FROM employees WHERE email = ?", [email?.toLowerCase()]);
    const employee = rows[0];

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const accounts = typeof employee.Accounts === 'string' ? JSON.parse(employee.Accounts) : employee.Accounts;

    if (accounts?.SocialInsuranceNumber !== SocialInsuranceNumber) {
      return res.status(400).json({ message: "SocialInsuranceNumber not match" });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    await sqlDB.execute("UPDATE employees SET password = ? WHERE id = ?", [password, employee.id]);

    return res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.error(`forgotPassword error:`, error);
    return res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { OldPassword, NewPassword, ConfirmNewPassword, code } = req.body;
    
    const [rows] = await sqlDB.execute("SELECT * FROM employees WHERE EmployeeCode = ?", [code]);
    const employee = rows[0];

    if (!employee || employee.password !== OldPassword) {
      return res.status(400).json({ message: "OldPassword not match or employee not found" });
    }
    if (NewPassword !== ConfirmNewPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    await sqlDB.execute("UPDATE employees SET password = ? WHERE id = ?", [NewPassword, employee.id]);

    return res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.error(`changePassword error:`, error);
    return res.status(500).json({ message: error.message, stack: error.stack });
  }
};
