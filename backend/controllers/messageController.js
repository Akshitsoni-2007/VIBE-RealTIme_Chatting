import mongoose from "mongoose";
import { Conversation } from "../models/conversationModel.js";
import { Message } from "../models/messageModel.js";
import { emitMessage } from "../socket/socket.js";

export const sendMessage = async (req, res) => {
    try {
        const senderId = req.id;
        const recieverId = req.params.id;
        const message = req.body?.message;
        if (!mongoose.isValidObjectId(recieverId) || recieverId === senderId ||
            typeof message !== "string" || !message.trim() || message.length > 10000) {
            return res.status(400).json({ message: "Invalid message or recipient" });
        }
        let conversation = await Conversation.findOne({
            participants: { $all: [senderId, recieverId] }
        });
        if (!conversation) {
            conversation = await Conversation.create({ participants: [senderId, recieverId] });
        }
        const newMessage = await Message.create({ senderId, recieverId, message: message.trim() });
        await Conversation.updateOne({ _id: conversation._id }, { $push: { messages: newMessage._id } });
        emitMessage(recieverId, newMessage);
        return res.status(201).json({ newMessage });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Unable to send message" });
    }
};

export const getMessage = async (req, res) => {
    try {
        const recieverId = req.params.id;
        const senderId = req.id;
        if (!mongoose.isValidObjectId(recieverId)) {
            return res.status(400).json({ message: "Invalid recipient" });
        }
        const messages = await Message.find({
            $or: [
                { senderId, recieverId },
                { senderId: recieverId, recieverId: senderId }
            ]
        }).sort({ createdAt: 1, _id: 1 });
        res.set("Cache-Control", "no-store");
        return res.status(200).json(messages);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Unable to load messages" });
    }
};
