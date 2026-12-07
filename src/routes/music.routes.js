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

router.get("/:id", authMiddleware.authArtist, async (req, res) => {
    const music = await musicModel
        .findOne({
            _id: req.params.id,
            artist: req.user._id
        })
        .populate("artist", "username")

    if (!music) {
        return res.status(404).render("error", {
            title: "Music not found",
            message: "Song nahi mila."
        })
    }

    return res.render("artist/music-details", {
        title: music.title,
        music
    })
})


router.get("/user/:id", authMiddleware.authUser, async (req, res) => {
    const music = await musicModel
        .findById(req.params.id)
        .populate("artist", "username")

    if (!music) {
        return res.status(404).render("error", {
            title: "Music not found",
            message: "Ye song nahi mila."
        })
    }

    return res.render("user/music-details", {
        title: music.title,
        music
    })
})

module.exports = router