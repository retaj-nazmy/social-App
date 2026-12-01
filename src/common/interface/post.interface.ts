import { Types } from "mongoose";

export interface IPost {
  _id?: Types.ObjectId;
  content: string;
  author: Types.ObjectId;
}
