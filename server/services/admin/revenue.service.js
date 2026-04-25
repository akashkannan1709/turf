import Booking from "../../models/booking.model.js";

const PERIOD_FILTERS = {
  today: () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    return { createdAt: { $gte: start } };
  },
  weekly: () => {
    const start = new Date();
    start.setDate(start.getDate() - 7);

    return { createdAt: { $gte: start } };
  },
  monthly: () => {
    const start = new Date();
    start.setMonth(start.getMonth() - 1);

    return { createdAt: { $gte: start } };
  },
};

const buildRevenueMatchStage = ({ period, turfIds } = {}) => {
  const dateFilterFactory = PERIOD_FILTERS[period];
  const dateFilter = dateFilterFactory ? dateFilterFactory() : {};
  const turfFilter = Array.isArray(turfIds) && turfIds.length
    ? { turf: { $in: turfIds } }
    : {};

  return {
    $and: [
      dateFilter,
      turfFilter,
      { paymentStatus: "paid" },
    ],
  };
};

export const getRevenueSummary = async ({ period, turfIds } = {}) => {
  const [summary] = await Booking.aggregate([
    {
      $match: buildRevenueMatchStage({ period, turfIds }),
    },
    {
      $group: {
        _id: null,
        totalGross: { $sum: "$totalPrice" },
        totalRefund: {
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
        _id: 0,
        grossRevenue: "$totalGross",
        refundAmount: "$totalRefund",
        netRevenue: { $subtract: ["$totalGross", "$totalRefund"] },
      },
    },
  ]);

  return (
    summary || {
      grossRevenue: 0,
      refundAmount: 0,
      netRevenue: 0,
    }
  );
};
