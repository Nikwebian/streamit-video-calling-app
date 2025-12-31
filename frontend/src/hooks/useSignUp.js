import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signup } from '../lib/api.js';
function useSignUp() {

const queryClient = useQueryClient();
const {mutate, isPending, error} = useMutation({
mutationFn: signup,// Contains fullName, email, password 
onSuccess: () =>{ queryClient.invalidateQueries({queryKey:['authUser']}); 
}
});
return {isPending, error, signupMutation:mutate}; 
}
export default useSignUp;