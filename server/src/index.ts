import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { env } from './env'
import { api } from './router'

const app = express()
app.use(helmet())
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())
app.use(morgan('dev'))
app.use('/api', api)

app.listen(Number(env.PORT), ()=> {
  console.log(`server on http://localhost:${env.PORT}`)
})