import User from "../../models/user.model.js";
import Turf from "../../models/turf.model.js";
import Booking from "../../models/booking.model.js";
import OwnerRequest from "../../models/ownerRequest.model.js";
import Owner from "../../models/owner.model.js";
import chalk from "chalk";

const getDashboard = async (req, res) => {
  try {
    console.log("🔍 [DASHBOARD API] Request received");
    console.log("   Admin ID:", req.admin?.id);
    console.log("   Admin Role:", req.admin?.role);

    // Get counts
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

    console.log("📊 [COUNTS]");
    console.log("   Total Users:", totalUsers);
    console.log("   Total Owners:", totalOwners);
    console.log("   Total Turfs:", totalTurfs);
    console.log("   Total Bookings:", totalBookings);

    // Calculate Revenue with proper separation
    const revenueData = await Booking.aggregate([
      {
        $group: {
          _id: null,
          grossRevenue: { $sum: "$totalPrice" }, // Total from all bookings
          refundsAmount: {
            $sum: {
              $cond: [{ $gt: ["$refundAmount", 0] }, "$refundAmount", 0]
            }
          }, // Total refunded
          activeBookings: {
            $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] }
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] }
          },
        },
      },
    ]);

    console.log("💰 [AGGREGATION RESULT]:", revenueData);

    const revenue = revenueData[0] || {
      grossRevenue: 0,
      refundsAmount: 0,
      activeBookings: 0,
      cancelledBookings: 0,
    };

    const netRevenue = revenue.grossRevenue - revenue.refundsAmount;

    // Get 30 days booking history with revenue breakdown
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
              $cond: [{ $gt: ["$refundAmount", 0] }, "$refundAmount", 0]
            }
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

    // Get refund breakdown by reason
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

    console.log(chalk.cyan("📊 [ADMIN DASHBOARD]"));
    console.log(chalk.yellow(`  Gross Revenue: ₹${revenue.grossRevenue}`));
    console.log(chalk.yellow(`  Refunds: ₹${revenue.refundsAmount}`));
    console.log(chalk.green(`  Net Revenue: ₹${netRevenue}`));
    console.log(chalk.blue(`  Active Bookings: ${revenue.activeBookings}`));
    console.log(chalk.blue(`  Cancelled Bookings: ${revenue.cancelledBookings}`));

    const responseData = {
      totalUsers,
      totalOwners,
      totalTurfs,
      totalBookings,
      pendingRequests,
      rejectedRequests,
      // Revenue breakdown (MOST IMPORTANT)
      revenue: {
        grossRevenue: revenue.grossRevenue,
        refundsAmount: revenue.refundsAmount,
        netRevenue: netRevenue,
      },
      // Booking statistics
      bookingStats: {
        activeBookings: revenue.activeBookings,
        cancelledBookings: revenue.cancelledBookings,
      },
      bookingHistory,
      refundBreakdown,
    };

    console.log("✅ [SENDING RESPONSE]:", JSON.stringify(responseData, null, 2).substring(0, 200));

    return res.status(200).json(responseData);
  } catch (err) {
    console.log(chalk.red("Error in getDashboard:", err));
    console.error(chalk.red("Stack trace:"), err.stack);
    return res.status(500).json({ message: "Error getting dashboard", error: err.message });
  }
};

export default getDashboard;
