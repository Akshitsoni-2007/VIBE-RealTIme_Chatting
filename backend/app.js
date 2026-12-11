import "./config/dotenv.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRoute from "./routers/userRoute.js";
import messageRoute from "./routers/messageRoute.js";
import connectDB from "./config/database.js";

const app = express();

if (process.env.TRUST_PROXY) {
    app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: [process.env.FRONTEND_URL],
    credentials: true
}));

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "VIBE Backend" });
});

app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error(error);
        res.status(503).json({ message: "Database unavailable" });
    }
});

app.use("/api/v1/user", userRoute);
app.use("/api/v1/message", messageRoute);

export default app;
