import { getRevenueSummary } from "../../services/admin/revenue.service.js";

export const getAdminRevenue = async (req, res) => {
  try {
    if (req.admin?.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Unauthorized access denied" });
    }

    const revenue = await getRevenueSummary({ period: req.query.period });

    return res.status(200).json(revenue);
  } catch (error) {
    console.error("Error in getAdminRevenue:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
