"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentModel = void 0;
const mongoose_1 = require("mongoose");
const commentSchema = new mongoose_1.Schema({
    content: {
        type: String,
        required: true,
    },
    author: {
        type: mongoose_1.Types.ObjectId,
        ref: "User",
        required: true,
    },
    post: { type: mongoose_1.Types.ObjectId, ref: "Post", required: true },
}, { timestamps: true });
exports.commentModel = (0, mongoose_1.model)("Comment", commentSchema);
