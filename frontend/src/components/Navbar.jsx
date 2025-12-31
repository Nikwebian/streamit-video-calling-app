
import useAuthUser from  "../hooks/useAuthUser"; 
import { Link,useLocation } from "react-router"; 
import { BellIcon, ShipWheelIcon, LogOutIcon} from "lucide-react";
import ThemeSelector from "./ThemeSelector";
import useLogout from "../hooks/useLogout";

const Navbar = () => {
  const {authUser} = useAuthUser(); 
  const location = useLocation(); 
  const isChatPage = location.pathname?.startsWith('/chat');
const {logoutMutation} = useLogout(); 


  return <nav className={`bg-base-200 border-b border-base-300 flex items-center sticky-top-0 z-30 h-16`}>
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">  
      <div className="flex items-center justify-end w-full">
        {/* Logo Only in the Chat Page */}
        {isChatPage && (
          <div className="pl-5">
            <Link to ="/" className="flex items-center gap-2.5">
            <ShipWheelIcon className="size-7 text-primary"/>
            <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">StreamIt</span>
            </Link>
          </div>
           )} 
  <div className="flex items-center gap-3 sm:gap-4 ml-auto">
    <Link to ={"/notifications"}>
    <button className="btn btn-ghost btn-circle">
      <BellIcon className="size-5 text-base-content opacity-70"/>
      </button>
    </Link>
  </div>

  {/* ThemeSelector TO DO  */}
  <ThemeSelector />
          <div className="avtar">
            <div className="w-9 rounded-full">
              <img src= {authUser?.profilePic} alt="User Profile" rel = "noreferrer" />
            </div>
          </div>
          {/* LOGOUT Button */}
<button className="btn btn-ghost btn-circle" onClick={logoutMutation}>
  <LogOutIcon className = "h-6 w-6 text-base-content opacity-70"/> 
</button>
      </div>
    </div>
    </nav>
};

export default Navbar