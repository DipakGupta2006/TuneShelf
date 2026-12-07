const express = require("express")
const multer = require("multer")
const authMiddleware = require("../middlewares/auth.middleware")
const musicController = require("../controllers/music.controller")
const router = express.Router()
const musicModel = require("../models/music.model")

const upload = multer({
    storage: multer.memoryStorage()
})

router.post("/upload", authMiddleware.authArtist, upload.single("music"), musicController.createMusic)

router.get("/upload", authMiddleware.authArtist, (req, res) => {
    return res.render("artist/upload", {
        title: "Upload Music",
        user: req.user
    })
})

router.get("/list", authMiddleware.authArtist, async (req, res) => {
    const musics = await musicModel.find({
        artist: req.user._id
    })

    return res.render("artist/list", {
        title: "Your Music",
        musics
    })
})

router.get("/userMusicList", authMiddleware.authUser, async (req, res) => {
    const musics = await musicModel.find().populate("artist", "username")

    return res.render("user/userMusicList", {
        title: "Music Library",
        musics
    })
})   

module.exports = router