const express = require("express")
const cookieParser = require("cookie-parser")
const app = express()

app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }))
app.set("view engine", "ejs")

const authRoutes = require("./routes/auth.routes")
const pageRoutes = require("./routes/page.routes") // isme landing page ka route hoga
const musicRoutes = require("./routes/music.routes")



app.use("/", pageRoutes)

app.use("/api/auth", authRoutes)

app.use("/api/music", musicRoutes)

module.exports = app
