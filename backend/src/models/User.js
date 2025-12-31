import mongoose from 'mongoose'; 
import bcrypt from 'bcryptjs'; 
const userSchema = new mongoose.Schema({ 
     fullName:{ 
        type:String, 
        required:true
     },
     email:{ 
        type:String, 
        required:true, 
        unique:true
     },
     password:{ 
         type:String, 
         required:true,
         minlength:6
     },                                     
     bio:{
        type:String, 
        default: "", 
     },
     profilePic:{ 
         type:String, 
         default: ""
     },
     nativeLanguage:{ 
         type:String, 
         default:""
     }, 
     learningLanguage:{ 
         type:String, 
         default:"",
     },
     location:{ 
         type:String,
         default:"", 
     },
     // if the user get onboarded means will enter the username, password , email then the user will go inside this. ok. 
     isOnBoarded:{ 
         type:Boolean,
         default:false,
     },
     friends:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
     }],
},{timestamps:true}); 

userSchema.pre('save',async function(next){
    //If the password has not changed,
// → we skip hashing and directly call next() to continue saving.
    if(!this.isModified("password")) return next();  
    // we will get the password like this : 0290293 and we will try to hash it ok. -> kjdf98384jjsdkfje383840349 
    try{ 
        // Todo: We'll understand this once again. )
        const salt = await bcrypt.genSalt(10); 
        this.password = await bcrypt.hash(this.password,salt); 
        console.log("The Pre Saved Data has been used hence it is successfully saved here right");
        next();
    }
    catch(err){ 
         next(err); 

    }
});

userSchema.methods.matchPassword =  async function(enteredPassword){ 
    const isMatch = await bcrypt.compare(enteredPassword, this.password); 
    return isMatch; 
}

const User = mongoose.model('User',userSchema); 
//let we use the pre hook  used to do hashing the password. 
export default User; 

// | Type       | `this` refers to                 | Works in Mongoose? | Notes                             |
// | ---------- | -------------------------------- | ------------------ | --------------------------------- |
// | `function` | Current document instance (user) | ✅ Yes              | Correct behavior                  |
// | Arrow `=>` | Lexical parent scope             | ❌ No               | `this.password` becomes undefined |
