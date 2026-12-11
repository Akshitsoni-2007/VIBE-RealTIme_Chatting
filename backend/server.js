import "./config/dotenv.js";
import http from "node:http";
import app from "./app.js";
import { initializeSocket } from "./socket/socket.js";

const server = http.createServer(app);
initializeSocket(server);

export default server;
