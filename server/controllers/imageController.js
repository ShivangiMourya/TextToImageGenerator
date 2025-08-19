import axios from "axios";
import userModel from "../models/userModel.js";
import FormData from "form-data";
import jwt from "jsonwebtoken";

export const generateImage = async (req, res) => {
  try {
    // ✅ Extract token from headers
    const token = req.headers.token;

    if (!token) {
      return res.json({ success: false, message: "Not Authorized. Login Again" });
    }

    // ✅ Decode JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const { prompt } = req.body;

    // ✅ Fetch user
    const user = await userModel.findById(userId);
    if (!user || !prompt) {
      return res.json({ success: false, message: "Missing Details" });
    }

    if (user.creditBalance <= 0) {
      return res.json({
        success: false,
        message: "No Credit Balance",
        creditBalance: user.creditBalance,
      });
    }

    // ✅ Prepare FormData
    const formData = new FormData();
    formData.append("prompt", prompt);

    // ✅ Make API request to Clipdrop
    const { data } = await axios.post(
      "https://clipdrop-api.co/text-to-image/v1",
      formData,
      {
        headers: {
          ...formData.getHeaders(), // Required for multipart/form-data
          "x-api-key": process.env.CLIPDROP_API,
        },
        responseType: "arraybuffer",
      }
    );

    // ✅ Convert image to base64
    const base64Image = Buffer.from(data, "binary").toString("base64");
    const resultImage = `data:image/png;base64,${base64Image}`;

    // ✅ Update credit balance
    await userModel.findByIdAndUpdate(user._id, {
      creditBalance: user.creditBalance - 1,
    });

    // ✅ Send response
    res.json({
      success: true,
      message: "Image Generated",
      creditBalance: user.creditBalance - 1,
      resultImage,
    });
  } catch (error) {
    console.log("Image generation error:", error.message);
    res.json({ success: false, message: error.message });
  }
};
