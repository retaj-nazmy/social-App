import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../../config/env.service.js";

import type { Request, Response, NextFunction } from "express";
import { BadRequestException } from "../exception/error.exception.js";
import { IUser } from "../interface/user.interface.js";
import { IRequest } from "../interface/request.interface.js";




export const auth = (req: IRequest, res: Response, next: NextFunction) => {
  if (!req.headers.authorization) {
    throw new BadRequestException("authorization header is required");
  }
 

  let [flag, token] = req.headers.authorization.split(" ");
  if (!token) {
    throw new BadRequestException("undefined");
  }
  switch (flag) {
    case "Bearer":
      let decodedToken = jwt.decode(token) as JwtPayload;
      let signature: string;
      switch (decodedToken.aud) {
        case "admin":
          signature = env.accessAdminSignature as string;
          break;

        default:
          signature = env.accessUserSignature as string;
          break;
      }
      let decoded = jwt.verify(token, signature) as JwtPayload;
      if (decoded) {
        req.userId = decoded.id as string;
        next();
      } else {
        throw new BadRequestException("invalid token");
      }
  }
};
