import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protectRoutes = async (req, res, next) => {
     try {
          const token = req.cookies.jwt; // WE NEED THE COOKIE-PARSER FOR EXTRACTING THE TOKEN 
          // const authHeaders = req.headers?.authorization?.split(" ")[1]; // For the Bearer Token Ok 
          if (!token) {
               return res.status(401).json({ message: "Unauthorized User- No Token Provided ", success: true });
          }
          const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
          if (!decode) {
               return res.status(401).json({ message: "Unauthorized - Invalid token", success: false });
          }
          // Only userId payload me he or  db se pura data fetch kar lia mene ok. password ko choodke ok. 
          const user = await User.findById(decode.userId).select('-password');
          if (!user) {
               return res.status(401).json({ message: "Unauthorized User not found", success: false });
          }
          req.user = user;
          next();
     }
     catch (err) {
          console.error("Error in ProtectRoutes Middleware",err.message); 
          return res.status(500).json({message:"Internal Server Error:",error: err.message}); 
     }
}