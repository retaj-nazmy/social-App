import { ObjectId } from "mongoose";
import { RoleEnum } from "../enums/user.enum";

export interface IUser {
  _id?: string  | undefined;
  name: string;
  email: string;
  password: string;
  confirmPassword?: string | undefined;
  isVerified?: boolean | undefined;
  phone?: string | undefined;
  age?: number | undefined;
  role?: RoleEnum | undefined;
  otp?:string | undefined 
  followers?: ObjectId[] | undefined
  following?: ObjectId[] | undefined
  isPrivate?: boolean | undefined
  image?:string | undefined
}
