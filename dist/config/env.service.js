"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(`.env.${process.env.NODE_ENV}`) });
const port = process.env.PORT;
const databaseURL = process.env.DATABASE_URL;
const saltRounds = process.env.SALT_ROUNDS;
const mood = process.env.MOOD;
const accessUserSignature = process.env.ACCESS_USER_SIGNATURE;
const refreshUserSignature = process.env.REFRESH_USER_SIGNATURE;
const accessAdminSignature = process.env.ACCESS_ADMIN_SIGNATURE;
const refreshAdminSignature = process.env.REFRESH_ADMIN_SIGNATURE;
const emailUser = process.env.EMAIL;
const appPassword = process.env.APP_PASSWORD;
const redisURL = process.env.REDIS_URL;
const googleClientID = process.env.GOOGLE_CLIENT_ID;
const AWSkeyId = process.env.AWS_KEY_ID;
const AWSsecretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
const AWSregion = process.env.AWS_REGION;
const BucketName = process.env.BUCKET_NAME;
exports.env = {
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
};
