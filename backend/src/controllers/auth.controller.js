import User from '../models/User.js';
import jwt from 'jsonwebtoken'; 
import { upsertStreamUser } from '../lib/stream.js';
// import bcrypt from 'bcryptjs';
// signup API 
export const signup = async (req,res)=>{ 
    const {email,password,fullName} = req.body;     
    try{
        if(!email || !password || !fullName){ 
             return res.status(400).json({message:"All Fileld's Are Required",success:false}); 
        }
        if(password.length<6){ 
             return res.status(400).json({message:"Password Must be at least 6 characters",success:false}); 
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
        if(!emailRegex.test(email)){ 
             return res.status(400).json({message:"Invalid Email Format",success:false}); 
        }
        // check if user already exist 
        const existingUser = await User.findOne({email}); 
        if(existingUser){
             return res.status(400).json({message:"Email Already Exist Please use a Different Email", success:false}); 
        }
// Math.floor always round's down the number    and Math.random() will generate the random number 
        const  idx = Math.floor(Math.random()*100) + 1 ; // Create a Number between 1 - 100 
        // console.log(idx); 
        const randomAvtar = `https://avatar.iran.liara.run/public/${idx}.png`; 
        const  newUser  =  await User.create({ 
             email, 
             fullName,
             password,
             profilePic:randomAvtar
        });
        try{
        await upsertStreamUser({
            id:newUser._id.toString(),
            name:newUser.fullName, 
            image:newUser.profilePic || "", 
        });
        console.log(`Stream User Created for ${newUser.fullName}`); 
    }
    catch(err){
        console.log("Error Creating Stream User: ", err); 
    }

        // TODO: Create a User in STREAM as well  . 
        const token = jwt.sign({userId:newUser._id},process.env.JWT_SECRET_KEY,{expiresIn:'7d'}); 
        res.cookie("jwt",token,{
            maxAge: 7*24*60*60*1000, 
            httpOnly:true, // prevents XSS Attacks 
            sameSite:"strict", // Prevent CSRF Attacks 
            secure:process.env.NODE_ENV === 'production'
        });
        res.status(201).json({message:"User Created Successfully",success:true,user:newUser}); 
    }
    catch(err){ 
      console.error("Error in the Signup Controller",err);  
      res.status(500).json({message:"Internal Server Error While Signup",success:false}); 
    }
}; 
// login API 
export const login = async  (req,res)=>{ 
   try{
    const {email, password} = req.body; 
    if(!email || !password){
        return res.status(400).json({message:"All Fields Are Required",success:false});
    }
    const user = await User.findOne({email});
    console.log(user); 
    if(!user){ 
        return res.status(404).json({message:"User DoesNot Exist Please Enter the Correct Email Address",success:false}); 
   } 
//    const  isMatch = await bcrypt.compare(password,user.password);
//    console.log(user.password);    
   const isPasswordCorrect = await user.matchPassword(password);
   if(!isPasswordCorrect){
    return res.status(401).json({message:"Invalid Password",success:false}); 
   }
// Create a Token 
const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET_KEY, {expiresIn:"7d"}); 
res.cookie("jwt",token,{
     httpOnly:true,
     maxAge:7*24*60*60*1000, 
     sameSite:"strict",
     secure:process.env.NODE_ENV === "Production" 
}); 
return res.status(200).json({message:"User Logged In Successfully", user}); 
}
   catch(err){ 
     console.error("Error while Login [Internal Server Error]",err); 
     return res.status(500).json({message:"Internal Server Error", success:false}); 
   }
}; 
// logout API 
export const logout = async (req,res)=>{ 
      res.clearCookie("jwt");
      res.status(200).json({message:"User LoggedOut Successfully",success:true}); 
}
//Onboard API 
export const onboard = async (req,res)=>{ 
     try{ 
        const userId = req.user._id;// why _id because we got full user data ok. req.user = user from the Decoded token right. 
        console.log(userId);  
        const {fullName, bio, nativeLanguage, learningLanguage, location} = req.body ; 
        if(!fullName || !bio || !nativeLanguage || !learningLanguage|| ! location)
        {
            return res.status(400).json({message:"All Fields are Required",missingFields:
            [!fullName && "fullName", !bio && "bio", !nativeLanguage && "nativeLanguage", !learningLanguage && "learningLanguage",!location && "location"].filter(Boolean)
            ,success:false}); 
            // Ye apko batayega ki kon-kon si fields missing he dynamicall right. -> if missing he to text 
        }// here in ...req.body i will get the object form of data because parsed by express.json(); 
        const updateUser = await User.findByIdAndUpdate(userId,{...req.body,isOnBoarded:true},{new:true}); 
        if(!updateUser){
             return res.status(404).json({message:"User Not Found", success:false}); 
        }
        // TODO : WE HAVE TO UPDATE THE USER INFO IN STREAM OK.
     try{
        await upsertStreamUser({ 
            id: updateUser._id.toString(), 
            name:updateUser.fullName, 
            image:updateUser.profilePic || "",
        }); 
        console.log(`Stream User Updated after Onboarding for ${updateUser.fullName}`); 
    }
    catch(err){ 
         console.error(`Error in Updating the Stream User during Onboarding `,streamError.message); 
    }
    return res.status(200).json({message:"User Onboarded Successfullly",success:true, user:updateUser}); 
     }
     catch(err){ 
         console.error("Internal Server Error while Onboarding",err); 
         return res.status(500).json({message:"Internal Server ERROR",error:err}); 
     }
}; 

