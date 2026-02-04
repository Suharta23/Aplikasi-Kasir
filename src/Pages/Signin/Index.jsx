import Auth from "../../components/Layouts/Auth"

const Login=() => {
    return (
        < Auth 
            title="Welcome!"
            subtitle="Sign Up!"
            buttonText="Register"
            qution="Have an account?"
            type="signup"
            link="Sign In"
            href="/Login"
        />
    )
}   

export default Login