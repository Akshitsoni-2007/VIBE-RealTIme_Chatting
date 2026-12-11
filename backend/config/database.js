import mongoose from "mongoose";

let connectionPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGO_URI)
            .then((instance) => {
                console.log("DB connected");
                return instance.connection;
            })
            .finally(() => {
                connectionPromise = null;
            });
    }

    return connectionPromise;
};

export default connectDB;
