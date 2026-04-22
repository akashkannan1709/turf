import User from "../../models/user.model.js";
import Turf from "../../models/turf.model.js";
import Booking from "../../models/booking.model.js";
import OwnerRequest from "../../models/ownerRequest.model.js";
import Owner from "../../models/owner.model.js";
import { getRevenueSummary } from "../../services/admin/revenue.service.js";
import { getBookingSummary } from "../../services/bookingSummary.service.js";
import chalk from "chalk";

const getDashboard = async (req, res) => {
  try {
    console.log("[DASHBOARD API] Request received");
    console.log("   Admin ID:", req.admin?.id);
    console.log("   Admin Role:", req.admin?.role);

    const totalUsers = await User.countDocuments();
    const totalOwners = await Owner.countDocuments({ role: "owner" });
    const totalTurfs = await Turf.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const pendingRequests = await OwnerRequest.countDocuments({
      status: "pending",
    });
    const rejectedRequests = await OwnerRequest.countDocuments({
      status: "rejected",
    });

    console.log("[COUNTS]");
    console.log("   Total Users:", totalUsers);
    console.log("   Total Owners:", totalOwners);
    console.log("   Total Turfs:", totalTurfs);
    console.log("   Total Bookings:", totalBookings);

    const bookingSummary = await getBookingSummary();
    const isAdmin = req.admin?.role === "admin";
    const revenue = isAdmin ? await getRevenueSummary() : null;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const bookingHistory = await Booking.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          amount: { $sum: "$totalPrice" },
          refunds: {
            $sum: {
              $cond: [{ $gt: ["$refundAmount", 0] }, "$refundAmount", 0],
            },
          },
          bookingCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: "$_id",
          amount: 1,
          refunds: 1,
          netAmount: { $subtract: ["$amount", "$refunds"] },
          bookingCount: 1,
          _id: 0,
        },
      },
    ]);

    const refundBreakdown = await Booking.aggregate([
      { $match: { refundAmount: { $gt: 0 } } },
      {
        $group: {
          _id: "$refundReason",
          count: { $sum: 1 },
          totalAmount: { $sum: "$refundAmount" },
        },
      },
      {
        $project: {
          reason: "$_id",
          count: 1,
          totalAmount: 1,
          _id: 0,
        },
      },
    ]);

    console.log(chalk.cyan("[ADMIN DASHBOARD]"));
    if (isAdmin) {
      console.log(chalk.yellow(`  Gross Revenue: Rs.${revenue.grossRevenue}`));
      console.log(chalk.yellow(`  Refunds: Rs.${revenue.refundAmount}`));
      console.log(chalk.green(`  Net Revenue: Rs.${revenue.netRevenue}`));
    }
    console.log(chalk.blue(`  Active Bookings: ${bookingSummary.activeBookings}`));
    console.log(chalk.blue(`  Cancelled Bookings: ${bookingSummary.cancelledBookings}`));

    const responseData = {
      totalUsers,
      totalOwners,
      totalTurfs,
      totalBookings: bookingSummary.totalBookings,
      pendingRequests,
      rejectedRequests,
      ...(isAdmin && { revenue: {
        grossRevenue: revenue.grossRevenue,
        refundsAmount: revenue.refundAmount,
        netRevenue: revenue.netRevenue,
      } }),
      bookingStats: {
        activeBookings: bookingSummary.activeBookings,
        cancelledBookings: bookingSummary.cancelledBookings,
      },
      bookingHistory,
      refundBreakdown,
    };

    console.log("[SENDING RESPONSE]:", JSON.stringify(responseData, null, 2).substring(0, 200));

    return res.status(200).json(responseData);
  } catch (err) {
    console.log(chalk.red("Error in getDashboard:", err));
    console.error(chalk.red("Stack trace:"), err.stack);
    return res.status(500).json({ message: "Error getting dashboard", error: err.message });
  }
};

export default getDashboard;
