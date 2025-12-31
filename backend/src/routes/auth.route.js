import express from 'express'; 

import  {signup,login,logout, onboard} from '../controllers/auth.controller.js';
import { protectRoutes } from '../middleware/auth.middleware.js';
const router = express.Router(); 

router.post('/signup',signup); 

router.post('/login',login);

router.post ('/logout',logout); 

router.post('/onboarding',protectRoutes,onboard); 

// check if user is logged in or not.
router.get("/me",protectRoutes,(req,res)=>{
    return res.status(200).json({success:true,user: req.user}); 
});  

// We will add some more routes 
// forgot Password 
// send -reset password email .

export default router; 
