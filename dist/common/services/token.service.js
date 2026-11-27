"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateNewAccessToken = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_service_js_1 = require("../../config/env.service.js");
const error_exception_js_1 = require("../exception/error.exception.js");
const crypto_1 = __importDefault(require("crypto"));
const redis_service_js_1 = require("./redis.service.js");
const generateToken = async (user) => {
    let signature;
    let refreshSignature;
    let aud;
    switch (user.role) {
        case 1:
            signature = env_service_js_1.env.accessAdminSignature;
            refreshSignature = env_service_js_1.env.refreshAdminSignature;
            aud = "admin";
            break;
        // case "0":
        default:
            signature = env_service_js_1.env.accessUserSignature;
            refreshSignature = env_service_js_1.env.refreshUserSignature;
            aud = "user";
            break;
    }
    let accessToken = await jsonwebtoken_1.default.sign({ id: user._id }, signature, {
        expiresIn: "30min",
        audience: aud,
    });
    let refreshToken = await jsonwebtoken_1.default.sign({ id: user._id }, refreshSignature, {
        expiresIn: "1y",
        audience: aud,
        jwtid: crypto_1.default.randomUUID()
    });
    return { accessToken, refreshToken };
};
exports.generateToken = generateToken;
const generateNewAccessToken = async (refreshToken) => {
    let data = jsonwebtoken_1.default.decode(refreshToken);
    if (!data) {
        throw new error_exception_js_1.BadRequestException('invalid token');
    }
    let signature;
    let refreshSignature;
    let aud;
    switch (data.aud) {
        case "admin":
            signature = env_service_js_1.env.accessAdminSignature;
            refreshSignature = env_service_js_1.env.refreshAdminSignature;
            aud = "admin";
            break;
        // case "user":
        default:
            signature = env_service_js_1.env.accessUserSignature;
            refreshSignature = env_service_js_1.env.refreshUserSignature;
            aud = "user";
            break;
    }
    let decodedRefreshToken = jsonwebtoken_1.default.verify(refreshToken, refreshSignature);
    let revoked = await redis_service_js_1.redisService.exists(`revoked:${decodedRefreshToken.jti}`);
    if (revoked) {
        throw new error_exception_js_1.BadRequestException("token revoked");
    }
    let accessToken = await jsonwebtoken_1.default.sign({ id: decodedRefreshToken.id }, signature, {
        expiresIn: "30min",
        audience: aud,
    });
    return { accessToken };
};
exports.generateNewAccessToken = generateNewAccessToken;
