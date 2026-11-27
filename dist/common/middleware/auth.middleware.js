"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_service_js_1 = require("../../config/env.service.js");
const error_exception_js_1 = require("../exception/error.exception.js");
const auth = (req, res, next) => {
    if (!req.headers.authorization) {
        throw new error_exception_js_1.BadRequestException("authorization header is required");
    }
    let [flag, token] = req.headers.authorization.split(" ");
    if (!token) {
        throw new error_exception_js_1.BadRequestException("undefined");
    }
    switch (flag) {
        case "Bearer":
            let decodedToken = jsonwebtoken_1.default.decode(token);
            let signature;
            switch (decodedToken.aud) {
                case "admin":
                    signature = env_service_js_1.env.accessAdminSignature;
                    break;
                default:
                    signature = env_service_js_1.env.accessUserSignature;
                    break;
            }
            let decoded = jsonwebtoken_1.default.verify(token, signature);
            if (decoded) {
                req.userId = decoded.id;
                next();
            }
            else {
                throw new error_exception_js_1.BadRequestException("invalid token");
            }
    }
};
exports.auth = auth;
