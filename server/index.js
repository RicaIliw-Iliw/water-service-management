import express from "express";
import cors from "cors";
import "dotenv/config";
import concerns from "./routes/concerns.js";
import lookups from "./routes/lookups.js";
import actor from "./actor.js";

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use("/api", actor); // SR4: add the actor to the request
app.use("/api/concerns", concerns);
app.use("/api", lookups);
app.use((req, res) => res.status(404).json({ error: "Not found" }));
// SR5: short generic message to the user, details only in the server log
app.use((err, req, res, next) => {
  console.error(err);
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  res.status(500).json({ error: "Something went wrong. Please try again." });
});
// Normal server on your laptop; on Vercel the app is exported instead
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://water-service-management-web.vercel.app",
    ],
  })
);
}
export default app;

