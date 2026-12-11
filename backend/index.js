import "./config/dotenv.js";
import dns from "node:dns";
import server from "./server.js";
import connectDB from "./config/database.js";

// Preserve the existing local Atlas DNS workaround.
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const PORT = process.env.PORT || 8080;

try {
    await connectDB();
    server.listen(PORT, () => {
        console.log(`Server started at ${PORT}`);
    });
} catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
}
