"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentService = void 0;
const mongoose_1 = require("mongoose");
const error_exception_1 = require("../../common/exception/error.exception");
const comment_model_1 = require("../../database/model/comment.model");
const post_model_1 = require("../../database/model/post.model");
const database_reposatory_1 = require("../../database/reposatory/database.reposatory");
class CommentService {
    commentReposatory;
    postReposatory;
    constructor() {
        this.commentReposatory = new database_reposatory_1.DatabaseReposatory(comment_model_1.commentModel);
        this.postReposatory = new database_reposatory_1.DatabaseReposatory(post_model_1.postModel);
    }
    async createComment(postId, userId, content) {
        const post = await this.postReposatory.findById({ id: postId });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return await this.commentReposatory.create({
            content,
            author: new mongoose_1.Types.ObjectId(userId),
            post: new mongoose_1.Types.ObjectId(postId),
        });
    }
    async getPostComments(postId) {
        const post = await this.postReposatory.findById({ id: postId });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return await this.commentReposatory.find({
            filter: { post: new mongoose_1.Types.ObjectId(postId) },
        });
    }
    async getComment(postId, commentId) {
        const comment = await this.commentReposatory.findById({ id: commentId });
        if (!comment || comment.post.toString() !== postId) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        return comment;
    }
    async updateComment(postId, commentId, userId, content) {
        const comment = await this.commentReposatory.findOneAndUpdate({
            filter: {
                _id: commentId,
                post: new mongoose_1.Types.ObjectId(postId),
                author: new mongoose_1.Types.ObjectId(userId),
            },
            update: { content },
            options: { new: true },
        });
        if (!comment) {
            throw new error_exception_1.NotFoundException("comment not found or not yours");
        }
        return comment;
    }
    async deleteComment(postId, commentId, userId) {
        const comment = await this.commentReposatory.findById({ id: commentId });
        if (!comment || comment.post.toString() !== postId) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        const post = await this.postReposatory.findById({ id: postId });
        const isCommentOwner = comment.author.toString() === userId;
        const isPostOwner = post?.author.toString() === userId;
        if (!isCommentOwner && !isPostOwner) {
            throw new error_exception_1.NotFoundException("comment not found or not yours");
        }
        await this.commentReposatory.findByIdAndDelete(commentId);
        return comment;
    }
}
exports.CommentService = CommentService;
