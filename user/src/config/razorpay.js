import toast from "react-hot-toast";
import axiosInstance from "../hooks/useAxiosInstance";

const loadRazorpayScript = () => {
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const isMedianApp = () => Boolean(window.median);

export const createOrder = async (bookingDetails) => {
  const response = await axiosInstance.post(
    "/api/user/bookings/create-order",
    bookingDetails
  );
    return response.data;
};

export const handlePayment = async (order,user) => {
   return new Promise((resolve, reject) => {
    loadRazorpayScript().then((loaded) => {
      if (!loaded || !window.Razorpay) {
        reject(new Error("Unable to load Razorpay checkout"));
        return;
      }

      const callbackBaseUrl = axiosInstance.defaults.baseURL || window.location.origin;
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      order_id: order.id, // Make sure this is included
      name: "J4Turf",
      description: "Book a spot for your next adventure",

      handler: function (response) {
         if (response.error) {
          toast.error(response.error.message);
          reject(response.error);
        } else {
          resolve(response);
        }
      },
      prefill: {
        name: user.name,
        email: user.email,
        contact: "",
      },
      modal: {
        ondismiss: function () {
          reject(new Error("Payment cancelled"));
        },
      },
    };

    if (isMedianApp()) {
      options.callback_url = `${callbackBaseUrl}/api/user/bookings/razorpay-callback`;
      options.redirect = true;
      delete options.handler;
    }

    const rzp1 = new window.Razorpay(options);
    rzp1.open();
    });
  });
};
