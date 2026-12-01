import { model, Schema } from "mongoose";
import { IPost } from "../../common/interface/post.interface";

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      required: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

export const postModel = model<IPost>("post", postSchema);
