"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostService = void 0;
const mongoose_1 = require("mongoose");
const error_exception_1 = require("../../common/exception/error.exception");
const post_model_1 = require("../../database/model/post.model");
const database_reposatory_1 = require("../../database/reposatory/database.reposatory");
class PostService {
    postReposatory;
    constructor() {
        this.postReposatory = new database_reposatory_1.DatabaseReposatory(post_model_1.postModel);
    }
    async createPost(data, author) {
        let { content } = data;
        const post = await this.postReposatory.create({
            content,
            author: new mongoose_1.Types.ObjectId(author),
        });
        return post;
    }
    async getAllPosts(userId) {
        return await this.postReposatory.find({
            filter: { author: new mongoose_1.Types.ObjectId(userId) },
        });
    }
    async getPost(postId) {
        const post = await this.postReposatory.findById({ id: postId });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return post;
    }
    async updatePost(postId, userId, content) {
        const post = await this.postReposatory.findOneAndUpdate({
            filter: { _id: postId, author: new mongoose_1.Types.ObjectId(userId) },
            update: { content },
            options: { new: true },
        });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found or not yours");
        }
        return post;
    }
    async deletePost(postId, userId) {
        const post = await this.postReposatory.findById({ id: postId });
        if (!post || post.author.toString() !== userId) {
            throw new error_exception_1.NotFoundException("post not found or not yours");
        }
        await this.postReposatory.findByIdAndDelete(postId);
        return post;
    }
}
exports.PostService = PostService;
