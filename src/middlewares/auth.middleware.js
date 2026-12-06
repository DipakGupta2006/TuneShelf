const jwt = require("jsonwebtoken")
const userModel = require("../models/user.model")


const authArtist = (async (req, res, next) => {

    const token = req.cookies.token

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (decoded.role !== "artist") {
            return res.status(403).json({ message: "Forbidden" })
        }

        const user = await userModel
            .findById(decoded.id)
            .select("username email role")

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        if (user.role !== "artist") { 
            return res.status(403).json({ message: "Forbidden" })
        }

        req.user = user
        return next()

    }
    catch (err) {
        return res.status(401).json({ message: "Unauthorized" })
    }

})

const authUser = (async (req, res, next) => {

    const token = req.cookies.token

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (decoded.role !== "user") {
            return res.status(403).json({ message: "Forbidden" })
        }

        const user = await userModel
            .findById(decoded.id)
            .select("username email role")

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        if (user.role !== "user") { 
            return res.status(403).json({ message: "Forbidden" })
        }

        req.user = user
        return next()
    }
    catch (err) {
        return res.status(401).json({ message: "Unauthorized" })
    }

})

module.exports = { authArtist, authUser }