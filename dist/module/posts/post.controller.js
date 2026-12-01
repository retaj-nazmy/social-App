"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const post_service_1 = require("./post.service");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const success_response_1 = require("../../common/exception/success.response");
const router = (0, express_1.Router)();
const postService = new post_service_1.PostService();
router.post("/create-post", auth_middleware_1.auth, async (req, res) => {
    const post = await postService.createPost(req.body, req.userId);
    return (0, success_response_1.successResponse)({ res, message: "post created", data: post });
});
router.get("/get-my-posts", auth_middleware_1.auth, async (req, res) => {
    const posts = await postService.getAllPosts(req.userId);
    return (0, success_response_1.successResponse)({ res, message: "done", data: posts });
});
router.get("/:postId", auth_middleware_1.auth, async (req, res) => {
    const post = await postService.getPost(req.params.postId);
    return (0, success_response_1.successResponse)({ res, message: "done", data: post });
});
router.patch("/:postId", auth_middleware_1.auth, async (req, res) => {
    const post = await postService.updatePost(req.params.postId, req.userId, req.body.content);
    return (0, success_response_1.successResponse)({ res, message: "post updated", data: post });
});
router.delete("/:postId", auth_middleware_1.auth, async (req, res) => {
    await postService.deletePost(req.params.postId, req.userId);
    return (0, success_response_1.successResponse)({ res, message: "post deleted" });
});
exports.default = router;
