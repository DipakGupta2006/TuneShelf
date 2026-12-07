const { ImageKit } = require("@imagekit/nodejs")


const ImageKitClient = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY
})


const uploadFile = (async (file) => {

    const result = await ImageKitClient.files.upload({
        file,
        fileName: "TS_musics" + Date.now(),
        folder: "TuneShelf/musics"
    })

    return result
    
})


module.exports = { uploadFile }