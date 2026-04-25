import Booking from "../../models/booking.model.js";
import Turf from "../../models/turf.model.js";
import User from "../../models/user.model.js";
import { getRevenueSummary } from "../../services/admin/revenue.service.js";
 

export const getDashboardData = async (req, res) => {
  try {
    const ownerId =  req.owner.id;

    // Step 1: Find all turfs owned by this owner
    const turfs = await Turf.find({ owner: ownerId }).select("_id name");
    const turfIds = turfs.map((turf) => turf._id);

    const [
      totalBookings,
      revenue,
      bookingsPerTurf,
      revenueOverTime,
    ] = await Promise.all([
      Booking.countDocuments({ turf: { $in: turfIds } }),
      getRevenueSummary({ turfIds }),
      Booking.aggregate([
        { $match: { turf: { $in: turfIds } } },
        { $group: { _id: "$turf", count: { $sum: 1 } } },
        {
          $lookup: {
            from: "turves",
            localField: "_id",
            foreignField: "_id",
            as: "turfInfo",
          },
        },
        { $unwind: "$turfInfo" },
        { $project: { name: "$turfInfo.name", bookings: "$count" } },
      ]),
      Booking.aggregate([
        {
          $match: {
            turf: { $in: turfIds },
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            grossRevenue: {
              $sum: "$totalPrice",
            },
            refundAmount: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $eq: ["$status", "refunded"] },
                      { $eq: ["$refunded", true] },
                    ],
                  },
                  "$refundAmount",
                  0,
                ],
              },
            },
          },
        },
        {
          $project: {
            grossRevenue: 1,
            refundAmount: 1,
            netRevenue: { $subtract: ["$grossRevenue", "$refundAmount"] },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
      ]),
    ]);

   const  J4Turf =  await Booking.aggregate([
      { $match: { turf: { $in: turfIds } } },
      { $group: { _id: "$turf", bookings: { $sum: 1 } } },
      {
        $lookup: {
          from: "turfs",
          localField: "_id",
          foreignField: "_id",
          as: "turfInfo",
        },
      },
      { $unwind: "$turfInfo" },
      { $project: { name: "$turfInfo.name", bookings: 1 } },
    ]);
      console.log(J4Turf, "J4Turf");
    res.json({
      totalBookings,
      totalRevenue: revenue.netRevenue || 0,
      revenue,
      totalTurfs: turfs.length,
      bookingsPerTurf,
      revenueOverTime,
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    res
      .status(500)
      .json({ message: "Error fetching dashboard data", error: error.message });
  }
};
