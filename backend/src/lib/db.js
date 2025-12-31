import mongoose from 'mongoose'; 

export const  connectDB = async ()=>{
    try{
    await mongoose.connect(process.env.MONGO_URI); 
    console.log(`Mongodb Connected Successfully`); 
    }
    catch(err){ 
         console.log("Error in Connecting the Database",err); 
         process.exit(1); // 1 means Failure 
    }
}; 