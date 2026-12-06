const express = require("express")
const router = express.Router()
const authController = require("../controllers/auth.controller")


router.post("/register", authController.registerUser)
router.post("/login", authController.loginUser)
router.post("/logout", authController.logoutUser)

router.get("/login", (req, res) => {
    return res.render("login", { title: "Login", error: null })
})

router.get("/register", (req, res) => {
    return res.render("register", { title: "Register", error: null })
})


module.exports = router