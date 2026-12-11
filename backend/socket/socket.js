import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

let io;
const userSocketMap = Object.create(null);
const parseCookies = cookieParser();

export const emitMessage = (receiverId, message) => {
    io?.to("user:" + receiverId).emit("newMessage", message);
};

export const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: [process.env.FRONTEND_URL],
            methods: ["GET", "POST"],
            credentials: true
        },
        allowRequest: (req, callback) => {
            const origin = req.headers.origin;
            callback(null, !origin || origin === process.env.FRONTEND_URL);
        }
    });

    io.engine.use(parseCookies);

    io.use((socket, next) => {
        try {
            const token = socket.request.cookies?.token;
            if (!token) return next(new Error("Unauthorized"));

            const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY, {
                algorithms: ["HS256"]
            });

            if (typeof decoded.userID !== "string" || !/^[a-f0-9]{24}$/i.test(decoded.userID)) {
                return next(new Error("Unauthorized"));
            }

            socket.data.userId = decoded.userID;
            next();
        } catch {
            next(new Error("Unauthorized"));
        }
    });

    io.on("connection", (socket) => {
        console.log("User connected:", socket.id);
        const userId = socket.data.userId;
        socket.join("user:" + userId);
        (userSocketMap[userId] ??= new Set()).add(socket.id);

        io.emit("getOnlineUsers", Object.keys(userSocketMap));

        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id);
            userSocketMap[userId]?.delete(socket.id);
            if (!userSocketMap[userId]?.size) delete userSocketMap[userId];
            io.emit("getOnlineUsers", Object.keys(userSocketMap));
        });
    });

    return io;
};

export { io };
