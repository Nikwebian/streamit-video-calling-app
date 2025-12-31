import User from '../models/User.js';
import FriendRequest from '../models/FriendRequest.js';
//getRecommendedUsers
export const getRecommendedUsers = async (req, res) => {
    try {
        //⚙️ req.user.id — why it might also work
        // Here’s the cool part 👇
        // Mongoose adds a virtual getter for id, which returns _id as a string automatically.
        const currentUserId = req.user.id;
        const currentUser = req.user; 
        // This query finds users who are not me, not already my friends, and who have completed their profile setup — to show them as suggested users I can connect with.
        const recommendedUsers = await User.find({
            $and: [
                { _id: { $ne: currentUserId } }, // exclude Current User that is Me -> Such that in the dashboard if i am the user then my profile should not appear there. 
                { _id: { $nin: currentUser.friends} }, // exclude Current user's Friends. [If the user is already a friend then it should not appear in the recommended user's List]
                { isOnBoarded: true }
            ]
        });
        return res.status(200).json(recommendedUsers);
    }
    catch (err) {
        console.error("Error in getRecommendedUSers Controller", err.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
//getMyFriends
export const getMyFriends = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('friends').populate('friends', "fullName profilePic nativeLanguage learningLanguage");
        res.status(200).json(user.friends);
    }
    catch (err) {
        console.error("Error in getMyFriends Controller", err.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
//sendFriendRequest
export const sendFriendRequest = async (req, res) => {
    try {
        const myId = req.user._id;
        const { id: recipientId } = req.params;
        // prevent sending req to yourself. 
        if (myId.toString() === recipientId) {
            return res.status(400).json({ message: "You cannot send friend Request TO Yourself" });
        }
        const recipient = await User.findById(recipientId);
        if (!recipient) {
            return res.status(400).json({ message: "Recipient  Not Found" });
        }
        // check if user is already a friends 
        if (recipient.friends.includes(myId)) {
            return res.status(400).json({ message: "You are already Friends With this User" });
        }
        // check if a request already exists. 
        const existingRequest = await FriendRequest.findOne({
            $or: [
                { sender: myId, recipient: recipientId },
                { sender: recipientId, recipient: myId },
            ],
        });
        if (existingRequest) {
            return res.status(400).json({ message: "A Friend already Exists Between you and this User" });
        };
        const friendRequest = await FriendRequest.create({
            sender: myId,
            recipient: recipientId,
        });
        return res.status(201).json(friendRequest);
    }
    catch (err) {
        console.error("Error in sendFriendRequest Controller", err.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
//acceptRequest     
// export const acceptFriendRequest = async (req, res) => {
//     try {
//         const { id: requestId } = req.params;
//         const friendRequest = await FriendRequest.findById(requestId);
//         // kya ye id mere friendRequest Me padi he. 
//         if (!friendRequest) {
//             return res.status(400).json({ message: "Friend Request Not Found" });
//         }
//         // Verify the Current User is the Recipient 
//         if (friendRequest.recipient.toString() !== req.user.id) {
//             return res.status(403).json({ message: "You are not authorized to accept this request" });
//         } 
//         if (friendRequest.status === "accepted") {
//   return res.status(400).json({ message: "Request already accepted" });
// }

//         friendRequest.status = "accepted"; 
//         await friendRequest.save();
//         // add each user to other's friends array 
//         // $addToSet:{} adds elements to an array only if the element do not already exist. 
//         await User.findByIdAndUpdate(friendRequest.sender, {
//             $addToSet: { friends: friendRequest.recipient },
//         });
//         await User.findByIdAndUpdate(friendRequest.recipient, {
//             $addToSet: { friends: friendRequest.sender },
//         });
//         return res.status(200).json({ message: "Friend Request Accepted" });
//     }
//     catch (err) {
//         console.error("Error in AcceptFriendRequest Controller", err.message);
//         return res.status(500).json({ message: "Internal Server Error" });
//     }
// };
export const acceptFriendRequest = async (req, res) => {
  try {
    const { id: requestId } = req.params;
    const friendRequest = await FriendRequest.findById(requestId);
    if (!friendRequest) {
      return res.status(400).json({ message: "Friend Request Not Found" });
    }

    if (friendRequest.recipient.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not authorized to accept this request" });
    }

    if (friendRequest.status === "accepted") {
      return res.status(400).json({ message: "Request already accepted" });
    }

    friendRequest.status = "accepted";
    await friendRequest.save();

    await User.findByIdAndUpdate(friendRequest.sender, {
      $addToSet: { friends: friendRequest.recipient },
    });

    await User.findByIdAndUpdate(friendRequest.recipient, {
      $addToSet: { friends: friendRequest.sender },
    });

    return res.status(200).json({ message: "Friend Request Accepted" });
  } catch (err) {
    console.error("Error in AcceptFriendRequest Controller", err.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// getFriendRequests 
// “Kaun-kaun mujhe friend request bhej chuka hai (pending), aur kaun-kaun meri request accept kar chuka hai (accepted).”
export const getFriendRequests = async (req, res) => {
    try {
        
        const incomingReqs = await FriendRequest.find({
            recipient: req.user.id, // vo sari friendRequest dhundlo jaha me recipient hu ok. 
            status: "pending",
        }).populate("sender", "fullName profilePic nativeLanguage learningLanguage");
        const acceptedReqs = await FriendRequest.find({
            sender: req.user.id,
            status: "accepted",
        }).populate("recipient", "fullName profilePic");

        return res.status(200).json({ incomingReqs, acceptedReqs });
    }
    catch (err) {
        console.error("Error in getPendingFriendRequestController", err.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
// getOutgoingFriendReqs 
export const getOutgoingFriendReqs = async (req, res) => {
    try {
        const outgoingRequests = await FriendRequest.find({
            sender: req.user.id,
            status: "pending",
        }).populate("recipient", "fullName profilePic nativeLanguage learningLanguage");
        return res.status(200).json(outgoingRequests);
    }
    catch (err) {
        console.error("Error in getOutgoingFriendReqs Controller");
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

