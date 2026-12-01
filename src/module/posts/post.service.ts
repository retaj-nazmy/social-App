import { Types } from "mongoose";
import { NotFoundException } from "../../common/exception/error.exception";
import { IPost } from "../../common/interface/post.interface";
import { IUser } from "../../common/interface/user.interface";
import { postModel } from "../../database/model/post.model";
import { userModel } from "../../database/model/user.model";
import { DatabaseReposatory } from "../../database/reposatory/database.reposatory";

export class PostService {
  private postReposatory: DatabaseReposatory<IPost>;

  constructor() {
    this.postReposatory = new DatabaseReposatory<IPost>(postModel);
  }

  async createPost(data: IPost, author: string) {
    let { content } = data;

    const post = await this.postReposatory.create({
      content,
      author: new Types.ObjectId(author),
    } as IPost);
    return post;
  }

  async getAllPosts(userId: string) {
    return await this.postReposatory.find({
      filter: { author: new Types.ObjectId(userId) },
    });
  }

  async getPost(postId: string) {
    const post = await this.postReposatory.findById({ id: postId });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    return post;
  }

  async updatePost(postId: string, userId: string, content: string) {
    const post = await this.postReposatory.findOneAndUpdate({
      filter: { _id: postId, author: new Types.ObjectId(userId) },
      update: { content },
      options: { new: true },
    });
    if (!post) {
      throw new NotFoundException("post not found or not yours");
    }
    return post;
  }

  async deletePost(postId: string, userId: string) {
    const post = await this.postReposatory.findById({ id: postId });
    if (!post || post.author.toString() !== userId) {
      throw new NotFoundException("post not found or not yours");
    }
    await this.postReposatory.findByIdAndDelete(postId);
    return post;
  }
}
