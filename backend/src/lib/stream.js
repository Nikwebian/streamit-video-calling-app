import { StreamChat } from 'stream-chat';
import 'dotenv/config';

const apiKey = process.env.STEAM_API_KEY;
const apiSecret = process.env.STEAM_API_SECRET;

if (!apiKey || !apiSecret) {
    console.error("Stream API key or API Secret is Missing");
};

const streamClient = StreamChat.getInstance(apiKey, apiSecret);
// Because the upsertUsers() method supports batch operations (you can upsert multiple users at once).
// Example:
// await streamClient.upsertUsers([
//   { id: "user1", name: "Nikhil" },
//   { id: "user2", name: "Amit" }
// ]);
export const upsertStreamUser = async (userData) => {
    try {
        await streamClient.upsertUsers([userData]);
        return userData;
    }
    catch (err) {
        console.error("Error in Creating| Upserting  Stream User", err);
    }
};
// Will Create this Function Later : OK 
export const generateStreamToken = (userId) => {
    // ensure userId is a string. 
    try {
        const userIdStr = userId.toString();
        return streamClient.createToken(userIdStr);
    }
    catch (err) {
        console.error("Error in Creating the Stream Token", err.message);
    }
}