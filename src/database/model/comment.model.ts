import { model, Schema, Types } from "mongoose";
import { IComment } from "../../common/interface/comment.interface";

const commentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: true,
    },
    author: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    post: { type: Types.ObjectId, ref: "Post", required: true },
  },
  { timestamps: true },
);

export const commentModel = model<IComment>("Comment", commentSchema);
