"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = __importDefault(require("./auth.service"));
const validation_service_1 = require("../../common/services/validation.service");
const auth_validation_1 = require("./auth.validation");
const success_response_1 = require("../../common/exception/success.response");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const multer_1 = require("../../common/utils/multer");
// const authservice = new AuthService('test')
const router = (0, express_1.Router)();
router.post("/login", (0, validation_service_1.validation)(auth_validation_1.loginSchema), async (req, res) => {
    let data = await auth_service_1.default.login(req.body);
    (0, success_response_1.successResponse)({ res, message: "login", data });
});
router.post("/signup", (0, multer_1.upload)({}).single("image"), (0, validation_service_1.validation)(auth_validation_1.signupSchema), async (req, res) => {
    let data = await auth_service_1.default.signup(req.body, req.file);
    (0, success_response_1.successResponse)({ res, message: "signup success", data });
});
router.get("/get-user-profile", auth_middleware_1.auth, async (req, res, next) => {
    let data = await auth_service_1.default.getMyProfile(req.userId);
    (0, success_response_1.successResponse)({ res, message: "profile", data });
});
router.put("/verify-account", async (req, res) => {
    let data = await auth_service_1.default.verifyAccount(req.body);
    (0, success_response_1.successResponse)({ res, message: "verification success", data });
});
router.post("/generate-new-Access-token", async (req, res) => {
    let data = await auth_service_1.default.generateAccessToken(req.body);
    (0, success_response_1.successResponse)({
        res,
        message: "access token generated successfully",
        data,
    });
});
router.post("/logout", auth_middleware_1.auth, async (req, res) => {
    let data = await auth_service_1.default.logout(req.body.refreshToken);
    (0, success_response_1.successResponse)({ res, message: "logout success", data });
});
router.post("/forget-password", async (req, res) => {
    let data = await auth_service_1.default.forgetPassword(req.body);
    (0, success_response_1.successResponse)({ res, message: "code sent" });
});
router.post("/reset-password", async (req, res) => {
    let data = await auth_service_1.default.resetPassword(req.body);
    (0, success_response_1.successResponse)({ res, message: "your password reset successfully" });
});
router.post("/google-login", async (req, res) => {
    let data = await auth_service_1.default.loginWithGoogle(req.body.idToken);
    (0, success_response_1.successResponse)({ res, message: "google login success", data });
});
router.patch("/update-profile", auth_middleware_1.auth, async (req, res) => {
    let data = await auth_service_1.default.updateProfile(req.userId, req.body);
    (0, success_response_1.successResponse)({ res, message: "profile updated", data });
});
router.post("/follow/:id", auth_middleware_1.auth, async (req, res) => {
    let data = await auth_service_1.default.followUser(req.userId, req.params.id);
    (0, success_response_1.successResponse)({ res, message: "following", data });
});
router.post("/unfollow/:id", auth_middleware_1.auth, async (req, res) => {
    let data = await auth_service_1.default.UnFollowUser(req.userId, req.params.id);
    (0, success_response_1.successResponse)({ res, message: "unfollowing", data });
});
router.post("/search", auth_middleware_1.auth, async (req, res) => {
    let data = await auth_service_1.default.searchUsersWithSuggestion(req.userId, req.query.keyword);
    (0, success_response_1.successResponse)({ res, message: "done", data });
});
router.patch("/privacy", auth_middleware_1.auth, async (req, res) => {
    const data = await auth_service_1.default.updatePrivacy(req.userId, req.body.isPrivate);
    (0, success_response_1.successResponse)({ res, message: "privacy updated", data });
});
router.get("/user/:id", auth_middleware_1.auth, async (req, res) => {
    const data = await auth_service_1.default.getUserProfile(req.userId, req.params.id);
    (0, success_response_1.successResponse)({ res, message: "profile", data });
});
exports.default = router;
/**
 * login //
 * signup
 * getUserById
 * verify Account
 * generate new access token
 * resend otp api
 * forget password
 * reset password
 *
 * user module
 *
 */
