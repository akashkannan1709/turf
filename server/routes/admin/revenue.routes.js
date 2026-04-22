import express from "express";
import { getAdminRevenue } from "../../controllers/admin/revenue.controller.js";

const revenueRouter = express.Router();

revenueRouter.get("/", getAdminRevenue);

export default revenueRouter;
