import api from "./api";

export const getBids = async () => {
  try {
    const response = await api.get("/bids");
    return response.data;
  } catch (error) {
    console.error("Error fetching bids:", error);
    throw error;
  }
};

export const createBid = async (bidData) => {
  try {
    const response = await api.post("/bids", bidData);
    return response.data;
  } catch (error) {
    console.error("Error creating bid:", error);
    throw error;
  }
};
