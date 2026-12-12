import mongoose, { model, Types } from "mongoose";
import { IUser } from "../../common/interface/user.interface";
import { number } from "zod";
import { RoleEnum } from "../../common/enums/user.enum";

const userSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    unique: true,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  phone: {
    type: String,
  },
  age: {
    type: Number,
    required:false
  },
  role: {
    type: Number,
    enum: RoleEnum,
    default: RoleEnum.User,
  },
  followers: [
    {
      type: Types.ObjectId,
      ref: "User",
    },
  ],
  following: [
    {
      type: Types.ObjectId,
      ref: "User",
    },
  ],
  isPrivate: {
     type: Boolean,
      default: false
     },
     image:{
      type:String,
      required:false
     }
});

export const userModel = model<IUser>("user", userSchema);
