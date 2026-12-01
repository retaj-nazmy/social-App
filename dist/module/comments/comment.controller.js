"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comment_service_1 = require("./comment.service");
const success_response_1 = require("../../common/exception/success.response");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const router = (0, express_1.Router)();
const commentService = new comment_service_1.CommentService();
router.post("/create-comment/:postId", auth_middleware_1.auth, async (req, res) => {
    const comment = await commentService.createComment(req.params.postId, req.userId, req.body.content);
    return (0, success_response_1.successResponse)({ res, message: "comment created", data: comment });
});
router.get("/comments-for-an-post/:postId", auth_middleware_1.auth, async (req, res) => {
    const comments = await commentService.getPostComments(req.params.postId);
    return (0, success_response_1.successResponse)({ res, message: "done", data: comments });
});
router.get("/:postId/:commentId", auth_middleware_1.auth, async (req, res) => {
    const comment = await commentService.getComment(req.params.postId, req.params.commentId);
    return (0, success_response_1.successResponse)({ res, message: "done", data: comment });
});
router.patch("/:postId/:commentId", auth_middleware_1.auth, async (req, res) => {
    const comment = await commentService.updateComment(req.params.postId, req.params.commentId, req.userId, req.body.content);
    return (0, success_response_1.successResponse)({ res, message: "comment updated", data: comment });
});
router.delete("/:postId/:commentId", auth_middleware_1.auth, async (req, res) => {
    await commentService.deleteComment(req.params.postId, req.params.commentId, req.userId);
    return (0, success_response_1.successResponse)({ res, message: "comment deleted" });
});
exports.default = router;
