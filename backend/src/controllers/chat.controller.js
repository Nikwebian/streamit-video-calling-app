import { generateStreamToken } from "../lib/stream.js"; 


export const getStreamToken = async (req,res)=>{
    try{
        const token = generateStreamToken(req.user.id); 
       return  res.status(200).json({token}); 
    }
    catch(err)
    {
    console.error("Error in GetStream Controller",err.message); 
  return  res.status(500).json({message:"Internal Server Error"}); 
    }
};


