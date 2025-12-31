import { useMutation } from '@tanstack/react-query';
import useAuthUser from '../hooks/useAuthUser.js';
import{toast} from "react-hot-toast";
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { completeOnboarding } from '../lib/api.js';
import { ShuffleIcon, CameraIcon, MapPin   } from 'lucide-react';
import {useState} from 'react';
import { LANGUAGES } from '../constants/index.js';
import { MapPinIcon, ShipWheelIcon, LoaderIcon } from 'lucide-react';

const OnboardingPage = () => {
  const {isLoading,authUser} = useAuthUser();// Now i can use this anywhere
  const queryClient =  useQueryClient();
  const navigate = useNavigate();
if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    ); 
  }
  const [formState,setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    learningLanguage: authUser?.learningLanguage || "",
    location: authUser?.location || "",
    profilePic: authUser?.profilePic || "",
  });

  const {mutate:onboardingMutation, isPending} = useMutation({
    mutationFn: completeOnboarding,// we will create this completeOnboarding : Function's Mutation under the api.js 
    onSuccess: (data)=>{
        console.log('🎉 Onboarding API Success!');
        console.log('📦 Received data:', data);
        console.log('✅ isOnboarded in response:', data?.user?.isOnBoarded);
      toast.success("Profile Onboarded Successfully"); 
       // Update the cache with returned data
    queryClient.setQueryData(['authUser'], (oldData) => {
      const newData = {
        ...oldData,
        ...data,
        isOnBoarded: true
      };
      console.log('💾 Old cache data:', oldData);
      console.log('💾 New cache data:', newData);
      return newData;
    });

      queryClient.invalidateQueries({queryKey:['authUser']});

         // Navigate to home page after a short delay
    setTimeout(() => {
      console.log('🚀 Attempting navigation to home...');
      navigate('/', { replace: true });
    }, 500);
    },
    onError: (error)=>{toast.error(error.response?.data?.message || "Onboarding Failed"); }
  });
  
  const handleSubmit = (e)=>{
    e.preventDefault(); 
    onboardingMutation(formState);
  }
  const handleRandomAvtar = () => {
    const idx = Math.floor(Math.random() * 100) + 1; // 1-100 included 
    const randomAvtarUrl = `https://avatar.iran.liara.run/public/${idx}.png`; 
    setFormState({...formState, profilePic: randomAvtarUrl}); 
    toast.success("Random Profile Picture Generated");
  }

  return (
    <div className = "min-h-screen bg-base-100 flex items-center justify-center  p-4"data-theme="night">
      <div className='card bg-base-200 w-full max-w-3xl shadow-xl'>
        <div className='card-body p-6 sm:p-8'>
          <h1 className='text-2xl sm:text-3xl font-bold text-center mb-6'>Complete Your Profile</h1>
          <form onSubmit ={handleSubmit} className="space-y-4"> 
          {/*   PROFILE PIC CONTAINER */}
    <div className='flex flex-col items-center justify-center space-y-4'>
      {/* IMAGE PREVIEW */}
      <div className="size-32 rounded-full bg-base-300 overflow-hidden">
  {formState.profilePic ? (
    <img
      src={formState.profilePic}
      alt="Profile Preview"
      className="w-full h-full object-cover"
    />
  ) : (
    <div className="flex items-center justify-center h-full">
      <CameraIcon className="size-12 text-base-content opacity-40" />
    </div>
  )}
    </div>
    {/* GENERATE RANDOM AVTAR BTN */}
    <div className='flex items-center gap-2'>
      <button type='button' onClick={handleRandomAvtar} className='btn btn-accent'>
        <ShuffleIcon className='size-4 mr-2'/> 
        Generate Random Avtar
      </button>
    </div>
      </div>
  {/* FULL NAME */}
  <div className='form-control'>
    <label className="label">
      <span className='label-text'>Full Name</span>
    </label>
    <input type="text" name="fullName" value={formState.fullName}
    onChange={(e)=>setFormState({...formState,fullName:e.target.value})}
    className='input input-bordered w-full'
    placeholder='Your Full Name'
    />
  </div>
  {/* BIO */}
  <div className='form-control'>
    <label className="label">
      <span className='label-text'>Bio</span>
    </label>
    <textarea name="bio" value={formState.bio}
    onChange={(e)=>setFormState({...formState,bio:e.target.value})}
    className='textarea textarea-bordered h-24'
    placeholder='Tell Others about yourself and your learning goals'
    />  
  </div>
  {/* Languages */}
  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'> 
    {/* NATIVE LANGUAGE */}
    <div className='form-control'>
      <label className="label">
        <span className='label-text'>Native Language</span>
        </label>
        <select 
        name = "nativeLanguage"
        value = {formState.nativeLanguage}
        onChange={(e)=>setFormState({...formState,nativeLanguage: e.target.value})}
        className='select select-bordered w-full'>
        <option value = "">Select your Native Language</option>
        {LANGUAGES.map((lang)=>(
          <option key={`native- ${lang}`} value={lang.toLowerCase()}>{lang}</option>
        ))}
        </select>
    </div>
    {/* LEARNING LANGUAGE */}
   <div className='form-control'>
      <label className="label">
        <span className='label-text'>Learning Language</span>
        </label>
        <select 
        name = "learningLanguage"
        value = {formState.learningLanguage}
        onChange={(e)=>setFormState({...formState,learningLanguage: e.target.value})}
        className='select select-bordered w-full'>
        <option value = "">Select language your'e Learning</option>
        {LANGUAGES.map((lang)=>(
          <option key={`learning- ${lang}`} value={lang.toLowerCase()}>{lang}</option>
        ))}
        </select>
    </div>
  </div>
  {/* LOCATION */}
  <div className='form-control'>
    <label className="label">
      <span className='label-text'>Location</span>
      </label>
      <div className='relative'>
        <MapPinIcon className='absolute top-1/2 transform -translate-y-1/2 left-3 size-5  text-base-content opacity-70'/>
        <input type="text" name="location" value={formState.location}
        onChange={(e)=>setFormState({...formState,location: e.target.value})}
        className= "input input-bordered w-full pl-10"
        placeholder='City, Country'/>
      </div>
      </div>
      {/* SUBMIT BUTTON */}
      <button type='submit' className='btn btn-primary w-full mt-4' disabled={isPending}>
        {!isPending ? (
        <>   
        <ShipWheelIcon className='size-5 mr-2'/>
        Complete Onboarding
        </>
        ):(
        <>
          <LoaderIcon className='animate-spin size-5 mr-2'/>
          Onboarding...
       </>  
        )
      }
      </button>
          </form>
        </div>
      </div>
    </div>
  );  
}

export default OnboardingPage