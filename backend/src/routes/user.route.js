import express from 'express'; 
import { protectRoutes } from '../middleware/auth.middleware.js';
// protected Routes.js 
import { getRecommendedUsers, getMyFriends,sendFriendRequest, acceptFriendRequest, getFriendRequests, getOutgoingFriendReqs} from '../controllers/user.controller.js';


const router = express.Router(); 

//  we apply auth Middleware to all  Routes 
router.use(protectRoutes); 

//Get the Recommended Users and My Friends 
router.get('/',getRecommendedUsers);
router.get('/friends',getMyFriends); 

// Send the Friend Request . 
router.post('/friend-request/:id',sendFriendRequest); 
router.put('/friend-request/:id/accept',acceptFriendRequest); 

// getFriendRequests 
router.get('/friend-requests',getFriendRequests);
router.get('/outgoing-friend-requests',getOutgoingFriendReqs); 

export default router; 
