const jwt = require("jsonwebtoken")
const userModel = require("../models/user.model")

const renderLoginError = (res, status, error) => {
    return res.status(status).render("login", {
        title: "Login",
        error
    })
}

const requireRole = (role) => async (req, res, next) => {
    const token = req.cookies && req.cookies.token

    if (!token) {
        return renderLoginError(res, 401, "Please log in to continue")
    }

    let decoded
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (error) {
        res.clearCookie("token")
        return renderLoginError(res, 401, "Your session is invalid or expired. Please log in again")
    }

    try {
        const user = await userModel
            .findById(decoded.id)
            .select("username email role")

        if (!user) {
            res.clearCookie("token")
            return renderLoginError(res, 401, "Your account could not be found. Please log in again")
        }

        if (user.role !== role) {
            return res.status(403).render("error", {
                title: "Access denied",
                message: "You do not have permission to view this dashboard"
            })
        }

        req.user = user
        return next()
    } catch (error) {
        console.error("Authentication middleware failed:", error)
        return res.status(500).render("error", {
            title: "Server error",
            message: "Could not verify your account. Please try again later"
        })
    }
}

const authArtist = requireRole("artist")
const authUser = requireRole("user")

module.exports = { authArtist, authUser }