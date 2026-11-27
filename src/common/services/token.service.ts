import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../../config/env.service.js";
import { BadRequestException } from "../exception/error.exception.js";
import { IUser } from "../interface/user.interface.js";
import crypto from "crypto"
import { redisService } from "./redis.service.js";

export const generateToken = async (user:IUser) => {
  let signature:string;
  let refreshSignature:string;
  let aud:string;
  switch (user.role) {
    case 1:
      signature = env.accessAdminSignature as string;
      refreshSignature = env.refreshAdminSignature as string;
      aud = "admin";
      break;
    // case "0":
    default:
      signature = env.accessUserSignature as string;
      refreshSignature = env.refreshUserSignature as string;
      aud = "user";
      break;
  }

  let accessToken:string = await jwt.sign({ id: user._id }, signature, {
    expiresIn: "30min",
    audience: aud,
  })as string;
  let refreshToken:string = await jwt.sign({ id: user._id }, refreshSignature, {
    expiresIn: "1y",
    audience: aud,
     jwtid: crypto.randomUUID()
  })as string;

  return { accessToken, refreshToken };
};


export const generateNewAccessToken = async (refreshToken:string) => {
    let data = jwt.decode(refreshToken) as JwtPayload
    if (!data) {
        throw new BadRequestException('invalid token')
    }
  let signature:string;
  let refreshSignature:string;
  let aud:string;
  switch (data.aud) {
    case "admin":
      signature = env.accessAdminSignature as string;
      refreshSignature = env.refreshAdminSignature as string;
      aud = "admin";
      break;
    // case "user":
    default:
      signature = env.accessUserSignature as string;
      refreshSignature = env.refreshUserSignature as string;
      aud = "user";
      break;
  }
let decodedRefreshToken = jwt.verify(refreshToken, refreshSignature) as JwtPayload;
let revoked = await redisService.exists(`revoked:${decodedRefreshToken.jti}`)
if (revoked) {
  throw new BadRequestException("token revoked")
}
  let accessToken = await jwt.sign({ id: decodedRefreshToken.id }, signature, {
    expiresIn: "30min",
    audience: aud,
     
  });


  return { accessToken };
};
