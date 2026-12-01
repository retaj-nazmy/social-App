import { Types } from "mongoose";
import { NotFoundException } from "../../common/exception/error.exception";
import { IComment } from "../../common/interface/comment.interface";
import { IPost } from "../../common/interface/post.interface";
import { commentModel } from "../../database/model/comment.model";
import { postModel } from "../../database/model/post.model";
import { DatabaseReposatory } from "../../database/reposatory/database.reposatory";

export class CommentService {
  private commentReposatory: DatabaseReposatory<IComment>;
  private postReposatory: DatabaseReposatory<IPost>;

  constructor() {
    this.commentReposatory = new DatabaseReposatory<IComment>(commentModel);
    this.postReposatory = new DatabaseReposatory<IPost>(postModel);
  }

  async createComment(postId: string, userId: string, content: string) {
    const post = await this.postReposatory.findById({ id: postId });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    return await this.commentReposatory.create({
      content,
      author: new Types.ObjectId(userId),
      post: new Types.ObjectId(postId),
    } as IComment);
  }

  async getPostComments(postId: string) {
    const post = await this.postReposatory.findById({ id: postId });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    return await this.commentReposatory.find({
      filter: { post: new Types.ObjectId(postId) },
    });
  }

  async getComment(postId: string, commentId: string) {
    const comment = await this.commentReposatory.findById({ id: commentId });
    if (!comment || comment.post.toString() !== postId) {
      throw new NotFoundException("comment not found");
    }
    return comment;
  }

  async updateComment(
    postId: string,
    commentId: string,
    userId: string,
    content: string,
  ) {
    const comment = await this.commentReposatory.findOneAndUpdate({
      filter: {
        _id: commentId,
        post: new Types.ObjectId(postId),
        author: new Types.ObjectId(userId),
      },
      update: { content },
      options: { new: true },
    });
    if (!comment) {
      throw new NotFoundException("comment not found or not yours");
    }
    return comment;
  }

  async deleteComment(postId: string, commentId: string, userId: string) {
    const comment = await this.commentReposatory.findById({ id: commentId });
    if (!comment || comment.post.toString() !== postId) {
      throw new NotFoundException("comment not found");
    }
    const post = await this.postReposatory.findById({ id: postId });
    const isCommentOwner = comment.author.toString() === userId;
    const isPostOwner = post?.author.toString() === userId;
    if (!isCommentOwner && !isPostOwner) {
      throw new NotFoundException("comment not found or not yours");
    }
    await this.commentReposatory.findByIdAndDelete(commentId);
    return comment;
  }
}
