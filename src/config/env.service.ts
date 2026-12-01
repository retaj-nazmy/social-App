import dotenv from 'dotenv';
import path from "path";

dotenv.config({ path: path.resolve( `.env.${process.env.NODE_ENV}`) });

const port = process.env.PORT
const databaseURL = process.env.DATABASE_URL
const saltRounds = process.env.SALT_ROUNDS
const mood = process.env.MOOD
const accessUserSignature = process.env.ACCESS_USER_SIGNATURE
const refreshUserSignature = process.env.REFRESH_USER_SIGNATURE
const accessAdminSignature = process.env.ACCESS_ADMIN_SIGNATURE
const refreshAdminSignature = process.env.REFRESH_ADMIN_SIGNATURE
const emailUser = process.env.EMAIL
const appPassword = process.env.APP_PASSWORD
const redisURL= process.env.REDIS_URL
const googleClientID = process.env.GOOGLE_CLIENT_ID as string
const AWSkeyId = process.env.AWS_KEY_ID
const AWSsecretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
const AWSregion = process.env.AWS_REGION
const BucketName = process.env.BUCKET_NAME


export const env ={
    port,
    databaseURL,
    saltRounds,
    mood,
    accessUserSignature,
    refreshUserSignature,
    accessAdminSignature,
    refreshAdminSignature,
    emailUser,
    appPassword,
    redisURL,
    googleClientID,
    AWSkeyId,
    AWSsecretAccessKey,
    AWSregion,
    BucketName
}