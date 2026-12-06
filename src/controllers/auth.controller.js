const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")

const renderFormError = (res, status, view, title, error) => {
    return res.status(status).render(view, { title, error })
}

const registerUser = async (req, res) => {
    const { username, email, password, confirmPassword, role = "user" } = req.body || {}

    if (!username || !email || !password || !confirmPassword) {
        return renderFormError(res, 400, "register", "Register", "All fields are required")
    }

    if (password !== confirmPassword) {
        return renderFormError(res, 400, "register", "Register", "Password and confirm password do not match")
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return renderFormError(res, 400, "register", "Register", "Invalid email format")
    }

    const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
    if (!usernameRegex.test(username)) {
        return renderFormError(
            res,
            400,
            "register",
            "Register",
            "Username must be 3 to 30 characters and contain only letters, numbers, or underscores."
        )
    }

    if (!["user", "artist"].includes(role)) {
        return renderFormError(res, 400, "register", "Register", "Please select a valid role")
    }

    try {
        const isUserAlreadyExist = await userModel.findOne({
            $or: [
                { username },
                { email }
            ]
        })

        if (isUserAlreadyExist) {
            return renderFormError(res, 409, "register", "Register", "Username or email already exists")
        }

        const hash = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username,
            email,
            password: hash,
            role
        })

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET
        )

        res.cookie("token", token)
        return res.redirect(
            303,
            user.role === "user" ? "/user/dashboard" : "/artist/dashboard"
        )
    } catch (error) {
        if (error.code === 11000) {
            return renderFormError(res, 409, "register", "Register", "Username or email already exists")
        }

        console.error("Registration failed:", error)
        return renderFormError(res, 500, "register", "Register", "Could not create your account. Please try again.")
    }
}

const loginUser = async (req, res) => {
    const { username, email, password } = req.body || {}

    if ((!username && !email) || !password) {
        return renderFormError(res, 400, "login", "Login", "Enter your username or email and password")
    }

    try {
        const user = await userModel.findOne({
            $or: [
                { username },
                { email }
            ]
        })

        if (!user) {
            return renderFormError(res, 401, "login", "Login", "Username/email or password is incorrect")
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return renderFormError(res, 401, "login", "Login", "Username/email or password is incorrect")
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET
        )

        res.cookie("token", token)
        return res.redirect(
            303,
            user.role === "user" ? "/user/dashboard" : "/artist/dashboard"
        )
    } catch (error) {
        console.error("Login failed:", error)
        return renderFormError(res, 500, "login", "Login", "Could not log you in. Please try again.")
    }
}

const logoutUser = async (req, res) => {
    res.clearCookie("token")
    return res.redirect(303, "/api/auth/login")
}


module.exports = { registerUser, loginUser, logoutUser }