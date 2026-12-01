import express, { json } from 'express';
import authRouter from './module/auth/auth.controller';
import postRouter from './module/posts/post.controller'
import commentRouter from './module/comments/comment.controller'
import type { NextFunction, Request, Response } from 'express';
import { globalHandlingError } from './common/utils/handlingError';
import { ApplicationExceptuon, NotFoundException } from './common/exception/error.exception';
import { successResponse } from './common/exception/success.response';
import cors from "cors"
import { rateLimit } from 'express-rate-limit'
import { env } from './config/env.service';
import { DatabaseConnection } from './database/connection';
import { redisService } from './common/services/redis.service';


const app = express();

const Limit = rateLimit({
    windowMs: 10*60*1000, //10 mins
    limit:200,
    message: "too many requests"

})


app.use(json())
app.use(Limit)
app.use(cors({
    origin: "https://www.google.com"
}))

DatabaseConnection()
redisService.connect()
app.use('/auth', authRouter);   
app.use('/post', postRouter);   
app.use('/comment', commentRouter);   

app.get('/', (req:Request , res:Response, next:NextFunction)=>{
    successResponse({res, message: "server is running",data: "test"})
})
app.listen(env.port, () => {
    console.log(`server is running on port ${env.port}`);
    
})

app.use(globalHandlingError)