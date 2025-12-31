import {useParams, useNavigate} from "react-router"; 
import {useQuery} from '@tanstack/react-query'; 
import toast from "react-hot-toast"; 
import {useState, useEffect} from "react";
import PageLoader from "../components/PageLoader"; 
import { getStreamToken } from "../lib/api"; 
import useAuthUser from "../hooks/useAuthUser";
import {StreamVideo, StreamVideoClient,StreamCall, CallControls, SpeakerLayout, StreamTheme, CallingState, useCallStateHooks,} from "@stream-io/video-react-sdk"; 
import "@stream-io/video-react-sdk/dist/css/styles.css"; 


const STREAM_API_KEY =  import.meta.env.VITE_STREAM_API_KEY; 

const CallPage = () => {
  const {id} = useParams(); 
  const [client, setClient] = useState(null); 
  const [call, setCall] = useState(null); 
  const [isConnecting, setIsConnecting] = useState(true); 
  const {authUser, isLoading} = useAuthUser();  
  
  const {data: tokenData} = useQuery({ 
     queryKey: ["streamToken"], 
     queryFn:  getStreamToken, 
     enabled: !!authUser, 
  }); 

  const callId = id ; 
  useEffect(()=>{ 
     const initCall  = async ()=>{ 
      if(!tokenData.token || !authUser || !callId) return ; 
      try{ 
         console.log("Initializing Stream client..."); 
        const user = { 
           id: authUser._id, 
           name: authUser.fullName, 
           image: authUser.profilePic, 
        }
        const videoClient = new StreamVideoClient({ 
          apiKey: STREAM_API_KEY,
          user,
          token: tokenData.token, 
        })  
        const callInstance = videoClient.call("default", callId); 
        await callInstance.join({create:true}); 
        console.log("Joined call successfully"); 
        setClient(videoClient); 
        setCall(callInstance);
      }
      catch(err){ 
        console.error("Error joining call:", err); 
        toast.error("Could not join the call. Please try again"); 
      }
       finally{
         setIsConnecting(false); 
       }
     };
     initCall();    
  }, [tokenData, authUser,callId]); 

  if(isLoading || isConnecting) return <PageLoader /> ; 

  return(
  <div className="h-screen flex flex-col items-center justify-center">
    <div className="relative ">
      {
        client && call ? ( 
          <StreamVideo client = {client}>
            <StreamCall call= {call}>
            <CallContent />
            </StreamCall>
          </StreamVideo>
        ) : (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <p>Could not initialize call. Please refresh or call again later.</p> 

          </div>
        )
      }
    </div>

  </div>
  )
}

const CallContent = () =>{ 
  const {useCallCallingState} = useCallStateHooks(); 
  const callingState = useCallCallingState();
  const navigate = useNavigate(); 
  if(callingState === CallingState.LEFT) return navigate("/"); 

   return(
    <StreamTheme>
      <SpeakerLayout /> 
      <CallControls /> 
    </StreamTheme>
  ) 


}



export default CallPage; 