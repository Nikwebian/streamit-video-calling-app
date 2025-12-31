import {useQuery} from '@tanstack/react-query'; 
import { getAuthUser } from '../lib/api.js';
const useAuthUser = () => {
const {data, isLoading, error} = useQuery({
    queryKey:["authUser"],// Letter we will do the changes. 
    queryFn: getAuthUser,
    retry:false, // auth Check 
}); 
return {isLoading, authUser:data?.user, error};
};

export default useAuthUser;