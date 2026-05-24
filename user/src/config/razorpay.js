import toast from "react-hot-toast";
import axiosInstance from "../hooks/useAxiosInstance";

const loadRazorpayScript = () => {
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.crossOrigin = "anonymous";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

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

    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!razorpayKey) {
      const error = new Error("Razorpay key is missing. Set VITE_RAZORPAY_KEY_ID in your environment.");
      console.error(error);
      reject(error);
      return;
    }

    const options = {
      key: razorpayKey,
      amount: order.amount,
      currency: order.currency,
      order_id: order.id, // Make sure this is included
      name: "J4Turf",
      description: "Book a spot for your next adventure",

      handler: function (response) {
        if (response.error) {
          toast.error(response.error.message || "Payment failed");
          reject(new Error(response.error.message || "Payment failed"));
        } else {
          resolve(response);
        }
      },
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.phone || "",
      },
      modal: {
        ondismiss: function () {
          reject(new Error("Payment cancelled"));
        },
      },
    };

    const rzp1 = new window.Razorpay(options);
    rzp1.on("payment.failed", function (failure) {
      const message =
        failure?.error?.description || failure?.error?.reason || "Payment failed";
      toast.error(message);
      reject(new Error(message));
    });
    rzp1.open();
    });
  });
};
