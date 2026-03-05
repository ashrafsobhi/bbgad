import { Router } from "express";
import { getSQLDrivers, addSQLDriver } from "../modules/sql-demo.module.js";

const sqlDemoRouter = Router();

sqlDemoRouter.get("/drivers", getSQLDrivers);
sqlDemoRouter.post("/drivers", addSQLDriver);

export default sqlDemoRouter;
