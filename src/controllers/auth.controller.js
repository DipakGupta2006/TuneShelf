const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const { default: mongoose } = require("mongoose")

const registerUser = (async (req, res) => {

    const { username, email, password, confirmPassword, role = "user" } = req.body

    if (!username || !email || !password || !confirmPassword) {
        return res.status(400).json({ message: "All fields are required" })
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Password and Confirm Password do not match" })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" })
    }

    const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
    if (!usernameRegex.test(username)) {
        return res.status(400).json({ message: "Invalid username format. It should be alphanumeric and can include underscores, with a length between 3 to 30 characters." })
    }


    const isUserALreadyExist = await userModel.findOne({

        $or: [
            { username },
            { email }
        ]

    })

    if (isUserALreadyExist) {
        return res.status(400).json({ message: "User already exists" })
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

    // if (user.role === "user") {
    //     return res.status(201).render("user/dashboard", {
    //         title: "Dashboard",
    //         user: {
    //             id: user._id,
    //             username: user.username,
    //             email: user.email,
    //             role: user.role
    //         }
    //     })
    // }
    // return res.status(201).render("artist/dashboard", {
    //     title: "Dashboard",
    //     user: {
    //         id: user._id,
    //         username: user.username,
    //         email: user.email,
    //         role: user.role
    //     }
    // })
    return res.redirect(
        303,
        user.role === "user" ? "/user/dashboard" : "/artist/dashboard"
    )
})


const loginUser = (async (req, res) => {

    const { username, email, password } = req.body

    const user = await userModel.findOne({

        $or: [
            { username },
            { email }
        ]

    })

    if (!user) {
        return res.status(400).json({ message: "User does not exist" })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(400).json({ message: "Invalid password" })
    }


    const token = jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET
    )

    res.cookie("token", token)

    // if (user.role === "user") {
    //     return res.status(200).render("user/dashboard", {
    //         title: "Dashboard",
    //         user: {
    //             id: user._id,
    //             username: user.username,
    //             email: user.email,
    //             role: user.role
    //         }
    //     })
    // }
    // return res.status(200).render("artist/dashboard", {
    //     title: "Dashboard",
    //     user: {
    //         id: user._id,
    //         username: user.username,
    //         email: user.email,
    //         role: user.role
    //     }
    // })

    return res.redirect(
        303,
        user.role === "user" ? "/user/dashboard" : "/artist/dashboard"
    )

})

const logoutUser = (async (req, res) => {

    res.clearCookie("token")

    return res.redirect(303, "/api/auth/login")
    
})



module.exports = { registerUser, loginUser, logoutUser }