import express from "express"
import dotenv from "dotenv"
import AutomationRouter from "./router/Automation.router.js"
import cors from "cors"
dotenv.config()
const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors())

app.use("/api/automation", AutomationRouter)

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`http://localhost:${port}`);
  
})