"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const database_reposatory_1 = require("../../database/reposatory/database.reposatory");
const user_model_1 = require("../../database/model/user.model");
const error_exception_1 = require("../../common/exception/error.exception");
const encryption_service_1 = require("../../common/services/encryption.service");
const token_service_1 = require("../../common/services/token.service");
const redis_service_1 = require("../../common/services/redis.service");
const email_service_1 = require("../../common/services/email.service");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const google_auth_library_1 = require("google-auth-library");
const env_service_1 = require("../../config/env.service");
const cloud_service_1 = require("../../common/services/cloud.service");
class AuthService {
    authReposatory;
    constructor() {
        this.authReposatory = new database_reposatory_1.DatabaseReposatory(user_model_1.userModel);
    }
    //LOGIN
    async login(data) {
        let { email, password } = data;
        let existedUser = await this.authReposatory.findOne({ filter: { email } });
        if (!existedUser) {
            throw new error_exception_1.NotFoundException("user not found");
        }
        let matchedPassword = await (0, encryption_service_1.compareHash)({
            plainText: password,
            hashedData: existedUser.password,
        });
        if (!matchedPassword) {
            throw new error_exception_1.BadRequestException("password not match");
        }
        if (!existedUser.isVerified) {
            throw new error_exception_1.BadRequestException("user not verified");
        }
        let { accessToken, refreshToken } = await (0, token_service_1.generateToken)(existedUser);
        return { message: "user login successfully", accessToken, refreshToken };
    }
    //SIGNUP
    async signup(data, file) {
        let { name, email, password, confirmPassword, phone } = data;
        let existedUser = await this.authReposatory.findOne({ filter: { email } });
        if (existedUser) {
            throw new error_exception_1.BadRequestException("email already exist");
        }
        if (password != confirmPassword) {
            throw new error_exception_1.BadRequestException("password and confirm password not match");
        }
        let hashedPassword = await (0, encryption_service_1.generateHash)({ plainText: password });
        if (!hashedPassword) {
            throw new error_exception_1.BadRequestException("password not hashed");
        }
        let otp = crypto_1.default.randomInt(100000, 1000000);
        let key = "";
        if (file) {
            // key = await s3Service.createPresignUrl({originalname:"test-img"})
            key = await cloud_service_1.s3Service.uploadBigAsset({ file });
        }
        let addedUser = await this.authReposatory.create({
            name,
            email,
            password: hashedPassword,
            // age,
            phone,
            image: key
        });
        redis_service_1.redisService.set(`${addedUser._id}:OTP`, String(otp), 300);
        await (0, email_service_1.sendEmail)({
            to: addedUser.email,
            subject: "signup",
            html: `<h1>${otp}</h1>`,
        });
        // return addedUser
        return {
            message: "signup",
            User: {
                _id: addedUser._id,
                name: addedUser.name,
                email: addedUser.email,
            },
        };
    }
    //PROFILE
    async getMyProfile(id) {
        let userData = await this.authReposatory.findOne({ filter: { _id: id } });
        if (!userData) {
            throw new error_exception_1.NotFoundException("user not found");
        }
        return {
            _id: userData._id,
            name: userData.name,
            email: userData.email,
            age: userData.age,
            phone: userData.phone,
        };
    }
    //VERIFY-ACC
    async verifyAccount(data) {
        let { otp, email } = data;
        let userData = await this.authReposatory.findOne({ filter: { email } });
        if (!userData) {
            throw new error_exception_1.NotFoundException("user not found");
        }
        if (userData.isVerified) {
            throw new error_exception_1.BadRequestException("user already verified");
        }
        let redisOTP = await redis_service_1.redisService.get(`${userData._id}:OTP`);
        if (redisOTP != otp) {
            throw new error_exception_1.BadRequestException("otp is wrong");
        }
        userData.isVerified = true;
        await this.authReposatory.save(userData);
        return { _id: userData._id, name: userData.name, email: userData.email };
    }
    //GENERATE NEW ACCOUNT
    async generateAccessToken(refreshToken) {
        let { accessToken } = await (0, token_service_1.generateNewAccessToken)(refreshToken);
        if (!accessToken) {
            throw new error_exception_1.BadRequestException("something went wrong");
        }
        return { accessToken };
    }
    //LOGOUT
    async logout(refreshToken) {
        let decoded = jsonwebtoken_1.default.decode(refreshToken);
        if (!decoded) {
            throw new error_exception_1.BadRequestException("invalid token");
        }
        let ttl = decoded.exp - Math.floor(Date.now() / 1000);
        await redis_service_1.redisService.set(`revoked:${decoded.jti}`, "1", ttl);
        return { message: "logged out" };
    }
    //FORGET-PASS
    async forgetPassword(data) {
        let { email } = data;
        let userData = await this.authReposatory.findOne({ filter: { email } });
        if (!userData) {
            throw new error_exception_1.NotFoundException("user not found");
        }
        let code = crypto_1.default.randomInt(100000, 1000000);
        await redis_service_1.redisService.set(`reset:${email}`, String(code), 600);
        await (0, email_service_1.sendEmail)({
            to: email,
            subject: "reset password",
            html: `<h1>${code}</h1>`,
        });
    }
    //VERIFY-RESET-PASS
    async verifyResetPass(data) {
        let { email, otp } = data;
        let redisCode = await redis_service_1.redisService.get(`reset:${email}`);
        if (!redisCode) {
            throw new error_exception_1.BadRequestException("time out ");
        }
        if (otp != redisCode) {
            throw new error_exception_1.BadRequestException("code is wrong");
        }
    }
    //RESET-PASS
    async resetPassword(data) {
        let { email, otp, password } = data;
        await this.verifyResetPass(data);
        let user = await this.authReposatory.findOne({ filter: { email } });
        if (!user) {
            throw new error_exception_1.BadRequestException("user not found");
        }
        let hashedNewPass = await (0, encryption_service_1.generateHash)({ plainText: password });
        user.password = hashedNewPass;
        await user.save();
        await redis_service_1.redisService.del(`reset:${email}`);
    }
    //SOCIAL LOGIN
    async verifyGoogleToken(idToken) {
        const client = new google_auth_library_1.OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: env_service_1.env.googleClientID,
        });
        return ticket.getPayload();
    }
    //LOGIN WITH GOOGLE
    async loginWithGoogle(idToken) {
        const payload = await this.verifyGoogleToken(idToken);
        if (!payload?.email_verified) {
            throw new error_exception_1.BadRequestException("google email not verified");
        }
        const email = payload.email;
        let user = await this.authReposatory.findOne({ filter: { email } });
        if (!user) {
            const randomPass = await (0, encryption_service_1.generateHash)({ plainText: crypto_1.default.randomUUID() });
            user = await this.authReposatory.create({
                name: payload.name,
                email,
                password: randomPass,
                isVerified: true,
            });
        }
        let { accessToken, refreshToken } = await (0, token_service_1.generateToken)(user);
        return { message: "user login successfully", accessToken, refreshToken };
    }
    //UPDATE
    async updateProfile(userId, data) {
        let { name, age, phone } = data;
        let updatedUser = await this.authReposatory.findOneAndUpdate({
            filter: { _id: userId },
            update: { name, age, phone },
            options: { new: true, select: "-password" },
        });
        if (!updatedUser) {
            throw new error_exception_1.BadRequestException("something went wrong");
        }
        return updatedUser;
    }
    //FOLLOW
    async followUser(userId, targetUserId) {
        if (userId == targetUserId) {
            throw new error_exception_1.BadRequestException("you can't follow yourself");
        }
        const targetUser = await this.authReposatory.findById({ id: targetUserId });
        if (!targetUser) {
            throw new error_exception_1.NotFoundException("user not found");
        }
        await this.authReposatory.findOneAndUpdate({
            filter: { _id: userId },
            update: { $addToSet: { following: targetUserId } },
        });
        await this.authReposatory.findOneAndUpdate({
            filter: { _id: targetUserId },
            update: { $addToSet: { followers: userId } },
        });
        return { message: "followed" };
    }
    //UNFOLLOW
    async UnFollowUser(userId, targetUserId) {
        if (userId == targetUserId) {
            throw new error_exception_1.BadRequestException("you can't unfollow yourself");
        }
        const targetUser = await this.authReposatory.findById({ id: targetUserId });
        if (!targetUser) {
            throw new error_exception_1.NotFoundException("user not found");
        }
        await this.authReposatory.findOneAndUpdate({
            filter: { _id: userId },
            update: { $pull: { following: targetUserId } },
        });
        await this.authReposatory.findOneAndUpdate({
            filter: { _id: targetUserId },
            update: { $pull: { followers: userId } },
        });
        return { message: "unfollowed" };
    }
    //SEARCH
    async searchUsersWithSuggestion(userId, keyword) {
        const me = await this.authReposatory.findById({ id: userId });
        const users = await this.authReposatory.find({
            filter: {
                name: { $regex: keyword, $options: "i" },
                _id: { $ne: userId },
            },
            select: "name age",
        });
        const connected = [...(me?.following || []), ...(me?.followers || [])].map(String);
        const first = users.filter((u) => {
            return connected.includes(String(u._id));
        });
        const rest = users.filter((u) => {
            return !connected.includes(String(u._id));
        });
        return [...first, ...rest];
    }
    async updatePrivacy(userId, isPrivate) {
        const user = await this.authReposatory.findOneAndUpdate({
            filter: { _id: userId },
            update: { isPrivate },
            options: { new: true, select: "-password" },
        });
        return user;
    }
    async getUserProfile(viewerId, targetId) {
        const target = await this.authReposatory.findById({ id: targetId, select: "-password" });
        if (!target) {
            throw new error_exception_1.NotFoundException("user not found");
        }
        const isFollower = (target.followers || []).map(String).includes(viewerId);
        const isMe = viewerId === targetId;
        if (target.isPrivate && !isFollower && !isMe) {
            return { _id: target._id, name: target.name, isPrivate: true };
        }
        return target;
    }
}
exports.AuthService = AuthService;
exports.default = new AuthService();
