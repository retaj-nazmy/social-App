"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importStar(require("express"));
const auth_controller_1 = __importDefault(require("./module/auth/auth.controller"));
const post_controller_1 = __importDefault(require("./module/posts/post.controller"));
const comment_controller_1 = __importDefault(require("./module/comments/comment.controller"));
const handlingError_1 = require("./common/utils/handlingError");
const success_response_1 = require("./common/exception/success.response");
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = require("express-rate-limit");
const env_service_1 = require("./config/env.service");
const connection_1 = require("./database/connection");
const redis_service_1 = require("./common/services/redis.service");
const app = (0, express_1.default)();
const Limit = (0, express_rate_limit_1.rateLimit)({
    windowMs: 10 * 60 * 1000, //10 mins
    limit: 200,
    message: "too many requests"
});
app.use((0, express_1.json)());
app.use(Limit);
app.use((0, cors_1.default)({
    origin: "https://www.google.com"
}));
(0, connection_1.DatabaseConnection)();
redis_service_1.redisService.connect();
app.use('/auth', auth_controller_1.default);
app.use('/post', post_controller_1.default);
app.use('/comment', comment_controller_1.default);
app.get('/', (req, res, next) => {
    (0, success_response_1.successResponse)({ res, message: "server is running", data: "test" });
});
app.listen(env_service_1.env.port, () => {
    console.log(`server is running on port ${env_service_1.env.port}`);
});
app.use(handlingError_1.globalHandlingError);
