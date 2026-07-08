require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`NovaMart API running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
  });
});

// Guard against unhandled promise rejections crashing the process silently
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});
