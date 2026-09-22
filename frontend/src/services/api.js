import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const inFlightRequests = new Map();

const getShared = (key, request) => {
  const existingRequest = inFlightRequests.get(key);
  if (existingRequest) return existingRequest;

  const nextRequest = request().finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, nextRequest);
  return nextRequest;
};

export const getCategories = async () => {
  const { data } = await getShared("categories", () => api.get("/categories/"));
  return data;
};

export const getCategoryRankings = async () => {
  const { data } = await getShared("category-rankings", () =>
    api.get("/category-rankings/"),
  );
  return data;
};

export const heartbeatActiveUser = async (visitorId) => {
  const { data } = await api.post("/active-users/", { visitor_id: visitorId });
  return data;
};

export const getSundaris = async ({
  page = 1,
  period = "all-time",
  category = "All",
} = {}) => {
  const key = `sundaris:${page}:${period}:${category}`;
  const { data } = await getShared(key, () =>
    api.get("/sundaris/", { params: { page, period, category } }),
  );
  return data;
};

export const searchInstagramHandles = async (instagramHandle) => {
  const { data } = await api.get("/search/", {
    params: { instagram_handle: instagramHandle },
  });
  return data;
};

export const getDailyRankings = async ({ category = "All" } = {}) => {
  const { data } = await api.get("/daily-rankings/", {
    params: { category },
  });
  return data;
};

export const getInstagramUserData = async (username) => {
  const { data: task } = await api.get(
    `/insta_user/${encodeURIComponent(username)}/`,
  );

  if (task.status === "SUCCESS" && task.profile) return task.profile;

  const maxAttempts = 60;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const { data } = await api.get(
      `/insta_user/status/${encodeURIComponent(task.task_id)}/`,
    );

    if (data.status === "SUCCESS") return data.profile;
    if (!["PENDING", "STARTED", "RETRY"].includes(data.status)) {
      throw new Error(data.error || "Unable to fetch Instagram profile data.");
    }
  }

  throw new Error("Instagram profile verification timed out.");
};

export const verifyPayment = async (orderId, razorpayResponse) => {
  const { data } = await api.post(
    `/verify-payment/${encodeURIComponent(orderId)}/`,
    {
      razorpay_order_id: razorpayResponse.razorpay_order_id,
      razorpay_payment_id: razorpayResponse.razorpay_payment_id,
      razorpay_signature: razorpayResponse.razorpay_signature,
    },
  );
  return data;
};

export const createPayment = async ({
  instagramHandle,
  categoryId,
  amount,
  paidBy = "frontend",
  profile,
}) => {
  const { data } = await api.post(
    `/sundari/${encodeURIComponent(instagramHandle)}/`,
    {
      category: Number(categoryId),
      amount,
      paid_by: paidBy,
      profile,
    },
  );

  return data;
};

export default api;
