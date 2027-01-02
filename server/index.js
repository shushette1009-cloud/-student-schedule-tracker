import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Student Schedule Tracker", timestamp: new Date().toISOString() });
});

app.get("/api/info", (_req, res) => {
  res.json({
    name: "Student Schedule Tracker",
    purpose: "Help college students organize classes, subjects, and assignment deadlines.",
    sdg: "SDG 4 - Quality Education"
  });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
