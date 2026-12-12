import { HydratedDocumentFromSchema, Model } from "mongoose";
import { IUser } from "../../common/interface/user.interface";
import { DatabaseReposatory } from "../../database/reposatory/database.reposatory";
import { loginDTO } from "./dto/auth.dto";
import { userModel } from "../../database/model/user.model";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/exception/error.exception";
import {
  compareHash,
  generateHash,
} from "../../common/services/encryption.service";
import {
  generateNewAccessToken,
  generateToken,
} from "../../common/services/token.service";
import { redisService } from "../../common/services/redis.service";
import { sendEmail } from "../../common/services/email.service";
import jwt, { JwtPayload } from "jsonwebtoken";
import crypto from "crypto";
import { auth, OAuth2Client } from "google-auth-library";
import { env } from "../../config/env.service";
import { s3Service } from "../../common/services/cloud.service";

export class AuthService {
  private authReposatory: DatabaseReposatory<IUser>;

  constructor() {
    this.authReposatory = new DatabaseReposatory<IUser>(userModel);
  }

  //LOGIN
  async login(data: IUser): Promise<any> {
    let { email, password } = data;
    let existedUser = await this.authReposatory.findOne({ filter: { email } });
    if (!existedUser) {
      throw new NotFoundException("user not found");
    }
    let matchedPassword = await compareHash({
      plainText: password,
      hashedData: existedUser.password,
    });
    if (!matchedPassword) {
      throw new BadRequestException("password not match");
    }
    if (!existedUser.isVerified) {
      throw new BadRequestException("user not verified");
    }
    let { accessToken, refreshToken } = await generateToken(existedUser);
    return { message: "user login successfully", accessToken, refreshToken };
  }

  //SIGNUP
  async signup(data: IUser, file: Express.Multer.File): Promise<any> {
    let { name, email, password, confirmPassword,  phone } = data;
    let existedUser = await this.authReposatory.findOne({ filter: { email } });
    if (existedUser) {
      throw new BadRequestException("email already exist");
    }
    if (password != confirmPassword) {
      throw new BadRequestException("password and confirm password not match");
    }
    let hashedPassword = await generateHash({ plainText: password });
    if (!hashedPassword) {
      throw new BadRequestException("password not hashed");
    }
    let otp = crypto.randomInt(100000, 1000000);
    let key: string = "";
    if (file) {
      // key = await s3Service.createPresignUrl({originalname:"test-img"})
      key = await s3Service.uploadBigAsset({ file }) as string;
    }
    let addedUser = await this.authReposatory.create({
      name,
      email,
      password: hashedPassword,
      // age,
      phone,
      image:key
    });

    redisService.set(`${addedUser._id}:OTP`, String(otp), 300);
    await sendEmail({
      to: addedUser.email,
      subject: "signup",
      html: `<h1>${otp}</h1>`,
    });
    // return addedUser
    return {
      message: "signup",
      User: {
        _id: addedUser._id,
        name: addedUser.name,
        email: addedUser.email,
      },
    };
  }

  //PROFILE
  async getMyProfile(id: string) {
    let userData = await this.authReposatory.findOne({ filter: { _id: id } });
    if (!userData) {
      throw new NotFoundException("user not found");
    }
    return {
      _id: userData._id,
      name: userData.name,
      email: userData.email,
      age: userData.age,
      phone: userData.phone,
    };
  }

  //VERIFY-ACC
  async verifyAccount(data: IUser) {
    let { otp, email } = data;
    let userData = await this.authReposatory.findOne({ filter: { email } });
    if (!userData) {
      throw new NotFoundException("user not found");
    }
    if (userData.isVerified) {
      throw new BadRequestException("user already verified");
    }
    let redisOTP = await redisService.get(`${userData._id}:OTP`);
    if (redisOTP != otp) {
      throw new BadRequestException("otp is wrong");
    }
    userData.isVerified = true;
    await this.authReposatory.save(userData);
    return { _id: userData._id, name: userData.name, email: userData.email };
  }

  //GENERATE NEW ACCOUNT
  async generateAccessToken(refreshToken: string) {
    let { accessToken } = await generateNewAccessToken(refreshToken);
    if (!accessToken) {
      throw new BadRequestException("something went wrong");
    }
    return { accessToken };
  }

  //LOGOUT
  async logout(refreshToken: string) {
    let decoded = jwt.decode(refreshToken) as JwtPayload;
    if (!decoded) {
      throw new BadRequestException("invalid token");
    }
    let ttl = decoded.exp! - Math.floor(Date.now() / 1000);
    await redisService.set(`revoked:${decoded.jti}`, "1", ttl);
    return { message: "logged out" };
  }

  //FORGET-PASS
  async forgetPassword(data: IUser) {
    let { email } = data;
    let userData = await this.authReposatory.findOne({ filter: { email } });
    if (!userData) {
      throw new NotFoundException("user not found");
    }
    let code = crypto.randomInt(100000, 1000000);
    await redisService.set(`reset:${email}`, String(code), 600);
    await sendEmail({
      to: email,
      subject: "reset password",
      html: `<h1>${code}</h1>`,
    });
  }

  //VERIFY-RESET-PASS
  async verifyResetPass(data: IUser) {
    let { email, otp } = data;
    let redisCode = await redisService.get(`reset:${email}`);
    if (!redisCode) {
      throw new BadRequestException("time out ");
    }
    if (otp != redisCode) {
      throw new BadRequestException("code is wrong");
    }
  }

  //RESET-PASS
  async resetPassword(data: IUser) {
    let { email, otp, password } = data;
    await this.verifyResetPass(data);
    let user = await this.authReposatory.findOne({ filter: { email } });
    if (!user) {
      throw new BadRequestException("user not found");
    }
    let hashedNewPass = await generateHash({ plainText: password });
    user.password = hashedNewPass as string;
    await user.save();

    await redisService.del(`reset:${email}`);
  }

  //SOCIAL LOGIN
  async verifyGoogleToken(idToken: string) {
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken,
      audience: env.googleClientID,
    });
    return ticket.getPayload();
  }

  //LOGIN WITH GOOGLE
  async loginWithGoogle(idToken: string) {
    const payload = await this.verifyGoogleToken(idToken);
    if (!payload?.email_verified) {
      throw new BadRequestException("google email not verified");
    }
    const email = payload.email as string;

    let user = await this.authReposatory.findOne({ filter: { email } });

    if (!user) {
      const randomPass = await generateHash({ plainText: crypto.randomUUID() });
      user = await this.authReposatory.create({
        name: payload.name as string,
        email,
        password: randomPass as string,
        isVerified: true,
      });
    }

    let { accessToken, refreshToken } = await generateToken(user);
    return { message: "user login successfully", accessToken, refreshToken };
  }

  //UPDATE
  async updateProfile(userId: string, data: IUser) {
    let { name, age, phone } = data;

    let updatedUser = await this.authReposatory.findOneAndUpdate({
      filter: { _id: userId },
      update: { name, age, phone },
      options: { new: true, select: "-password" },
    });
    if (!updatedUser) {
      throw new BadRequestException("something went wrong");
    }
    return updatedUser;
  }

  //FOLLOW
  async followUser(userId: string, targetUserId: string) {
    if (userId == targetUserId) {
      throw new BadRequestException("you can't follow yourself");
    }
    const targetUser = await this.authReposatory.findById({ id: targetUserId });
    if (!targetUser) {
      throw new NotFoundException("user not found");
    }
    await this.authReposatory.findOneAndUpdate({
      filter: { _id: userId },
      update: { $addToSet: { following: targetUserId } },
    });
    await this.authReposatory.findOneAndUpdate({
      filter: { _id: targetUserId },
      update: { $addToSet: { followers: userId } },
    });
    return { message: "followed" };
  }

  //UNFOLLOW

  async UnFollowUser(userId: string, targetUserId: string) {
    if (userId == targetUserId) {
      throw new BadRequestException("you can't unfollow yourself");
    }
    const targetUser = await this.authReposatory.findById({ id: targetUserId });
    if (!targetUser) {
      throw new NotFoundException("user not found");
    }
    await this.authReposatory.findOneAndUpdate({
      filter: { _id: userId },
      update: { $pull: { following: targetUserId } },
    });
    await this.authReposatory.findOneAndUpdate({
      filter: { _id: targetUserId },
      update: { $pull: { followers: userId } },
    });
    return { message: "unfollowed" };
  }

  //SEARCH
  async searchUsersWithSuggestion(userId: string, keyword: string) {
    const me = await this.authReposatory.findById({ id: userId });
    const users = await this.authReposatory.find({
      filter: {
        name: { $regex: keyword, $options: "i" },
        _id: { $ne: userId },
      },
      select: "name age",
    });
    const connected = [...(me?.following || []), ...(me?.followers || [])].map(
      String,
    );
    const first = users.filter((u) => {
    return  connected.includes(String(u._id));
    });
    const rest = users.filter((u) => {
      return !connected.includes(String(u._id));
    });
    return [...first, ...rest];
  }


async updatePrivacy(userId: string, isPrivate:boolean) {
  const user = await this.authReposatory.findOneAndUpdate({
    filter: {_id:userId},
    update: { isPrivate  },
    options: { new: true, select: "-password" },
  });
  return user;
}


async getUserProfile(viewerId: string, targetId: string) {
  const target = await this.authReposatory.findById({ id: targetId, select: "-password" });
  if (!target) {
    throw new NotFoundException("user not found");
  }
  const isFollower = (target.followers || []).map(String).includes(viewerId);
  const isMe = viewerId === targetId;

  if (target.isPrivate && !isFollower && !isMe) {
    return { _id: target._id, name: target.name, isPrivate: true };
  }
  return target;
}

}
export default new AuthService();
