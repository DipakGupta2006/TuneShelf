const express = require('express');
const authMiddleware = require("../middlewares/auth.middleware")
const router = express.Router();


router.get('/', (req, res) => {
    return res.render('index', { title: 'TuneShelf' });
})


router.get("/user/dashboard", authMiddleware.authUser, (req, res) => {
    return res.render("user/dashboard", {
        title: "User Dashboard",
        user: req.user
    })
})

router.get("/artist/dashboard", authMiddleware.authArtist, (req, res) => {
    return res.render("artist/dashboard", {
        title: "Artist Dashboard",
        user: req.user
    })
})

module.exports = router