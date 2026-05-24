import axios from "axios";

const sendNotification = async (playerId, title, message, data = {}) => {
  try {
    const response = await axios.post(
      "https://onesignal.com/api/v1/notifications",
      {
        app_id: process.env.ONESIGNAL_APP_ID,
        include_subscription_ids: [playerId],
        headings: { en: title },
        contents: { en: message },
        data,
      },
      {
        headers: {
          Authorization: `Key ${process.env.ONESIGNAL_REST_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Notification sent");
    return response.data;
  } catch (error) {
    console.error("OneSignal notification failed:", error.response?.data || error.message);
    throw error;
  }
};

export default sendNotification;
