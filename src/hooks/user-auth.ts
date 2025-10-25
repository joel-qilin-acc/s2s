import {useAuthActions} from "@convex-dev/auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import {z} from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"


const signInSchema = z.object({
    email : z.string().email("Invalid email address"),
    password : z.string().min(6, "Password must be at least 6 characters long"),
})

const signUpSchema = z.object({
    firstName : z.string().min(1, "First name is required"),
    lastName : z.string().min(1, "Last name is required"),
    email : z.string().email("Invalid email address"),
    password : z.string().min(6, "Password must be at least 6 characters long"),
    
})

type SignInData = z.infer<typeof signInSchema>
type SignUpData = z.infer<typeof signUpSchema>


export const useAuth = () => {
    const {signIn , signOut ,} = useAuthActions()
    const router = useRouter()
    const [isLoading, setisLoading] = useState(false)


    const signInForm = useForm<SignInData>({
        resolver : zodResolver(signInSchema),
        defaultValues : {
            email : "",
            password : "",
        }
    })

    const signUpForm = useForm<SignUpData>({
        resolver : zodResolver(signUpSchema),
        defaultValues : {
            firstName : "",
            lastName : "",
            email : "",
            password : "",
        }
    })

    const handleSignIn = async (data: SignInData) => {
        setisLoading(true)
        try {
            await signIn("password", {
                email : data.email,
                password : data.password,
                redirect : false,
            })
            router.push("/dashboard")
        } catch (error) {
          
            signInForm.setError("root.message", {
                message: "Invalid email or password",
            })
        }
        finally {
            setisLoading(false)
        }
    }

    const handleSignUp = async (data: SignUpData) => {
        setisLoading(true)
        try {
            await signIn("password", {
               name : `${data.firstName} ${data.lastName}`,
                email : data.email,
                password : data.password,
                flow : "signUp",  
            })
            router.push("/dashboard")
        } catch (error) {
            console.error(error)
            toast.error("Failed to create account. Email may already be in use.", {
                description: "Please try again",
            })
            signUpForm.setError("root", {
                message: "Failed to create account. Email may already be in use.",
            })
        }
        finally {
            setisLoading(false);
        }
    }

    const handleSignOut = async () => {
       try {
        await signOut()
        router.push("/auth/sign-in")
       } catch (error) {
        console.error(error)
        toast.error("Failed to sign out")
       }
 
    }
    return {
        signInForm,
        signUpForm,
        handleSignIn,
        handleSignUp,
        handleSignOut,
        isLoading,
    }
}