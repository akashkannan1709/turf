import axios from "axios";

const sendNotification = async (playerId, title, message, data = {}) => {
  try {
    await axios.post(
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
  } catch (error) {
    console.log(error.response?.data || error.message);
  }
};

export default sendNotification;
