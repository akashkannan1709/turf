import chalk from "chalk";
import Turf from "../../models/turf.model.js";
import TimeSlot from "../../models/timeSlot.model.js";
import HomeSlide from "../../models/homeSlide.model.js";
import HomeSlideSetting from "../../models/homeSlideSetting.model.js";
import { format, parseISO, startOfDay } from "date-fns";

const MAX_HOME_SLIDES = 5;
const DEFAULT_HOME_SLIDE_DURATION = 10;

// get all turfs
export const getAllTurfs = async (req, res) => {
  try {
    const turfs = await Turf.find({});
    return res.status(200).json({ turfs });
  } catch (err) {
    console.log(chalk.red("Error in getAllTurfs"), err);
    return res.status(500).json({ message: err.message });
  }
};

export const getHomeSlides = async (req, res) => {
  try {
    const [slides, settings] = await Promise.all([
      HomeSlide.find({ active: true }).sort({ order: 1, createdAt: -1 }).limit(MAX_HOME_SLIDES),
      HomeSlideSetting.findOne({ key: "home" }),
    ]);

    return res.status(200).json({
      slides,
      settings: {
        durationSeconds: settings?.durationSeconds || DEFAULT_HOME_SLIDE_DURATION,
        hiddenDefaultSlideIds: settings?.hiddenDefaultSlideIds || [],
      },
    });
  } catch (err) {
    console.log(chalk.red("Error in getHomeSlides"), err);
    return res.status(500).json({ message: err.message });
  }
};

// get single turf by id

export const getTurfById = async (req, res) => {
  const { id } = req.params;
  try {
    const turf = await Turf.findById(id);
    if (!turf) {
      return res.status(404).json({ message: "Turf not found" });
    }
    return res.status(200).json({ turf });
  } catch (error) {
    console.log(chalk.red("Error in getTurfById"), error);
    return res.status(500).json({ message: error.message });
  }
};

// get time slots by turf id

export const getTimeSlotByTurfId = async (req, res) => {
  const { date, turfId } = req.query;

  const selectedDate = new Date(date);
  const startOfSelectedDate = startOfDay(selectedDate);
  const endOfSelectedDate = new Date(startOfSelectedDate);
  endOfSelectedDate.setDate(endOfSelectedDate.getDate() + 1);

  const query = {
    turf: turfId,
    startTime: { $gte: startOfSelectedDate },
    endTime: { $lt: endOfSelectedDate },
    status: 'active', // Only fetch active bookings, exclude cancelled
  };

  try {
    // get all time slot when there is no turfid  in Timeslot db
    const bookedTime = await TimeSlot.find(query);
    const timeSlots = await Turf.findById(turfId).select([
      "openTime",
      "closeTime",
      "pricePerHour",
      "pricing",
    ]);
    return res.status(200).json({ timeSlots, bookedTime });
  } catch (error) {
    console.log(chalk.red("Error in getTimeSlotByTurfId"), error);
    return res.status(500).json({ message: error.message });
  }
};
