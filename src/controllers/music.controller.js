const musicModel = require("../models/music.model")
const jwt = require("jsonwebtoken")
const { uploadFile } = require("../services/storage.service")


const createMusic = (async (req, res) => {

    const { title } = req.body
    const file = req.file

    if(!file || !title) {
        return res.status(400).json({
            message: "Title and music file are required"
        })
    }

    if(!file.mimetype.startsWith("audio/")) {
        return res.status(400).json({
            message: "Invalid file type. Only audio files are allowed"
        })
    }


    const result = await uploadFile(file.buffer.toString("base64"))

    const music = await musicModel.create({
        uri: result.url,
        title,
        artist: req.user.id,
        artistName: req.user.username
    })

    // return res.status(201).json({
    //     message: "Music uploaded successfully",
    //     music: {
    //         id: music._id,
    //         title: music.title,
    //         uri: music.uri,
    //         artist: {
    //             id: req.user.id,
    //             username: req.user.username
    //         }
    //     }
    // })
        
    return res.redirect(303, "/api/music/list")
})



module.exports = { createMusic }