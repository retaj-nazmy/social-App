import { Router } from "express";

import type { NextFunction, Request, Response } from "express";
import authservice from "./auth.service";
import { validation } from "../../common/services/validation.service";
import { loginSchema, signupSchema } from "./auth.validation";
import { successResponse } from "../../common/exception/success.response";
import { IRequest } from "../../common/interface/request.interface";
import { auth } from "../../common/middleware/auth.middleware";
import { upload } from "../../common/utils/multer";

// const authservice = new AuthService('test')

const router: Router = Router();

router.post(
  "/login",
  validation(loginSchema),
  async (req: Request, res: Response): Promise<void> => {
    let data = await authservice.login(req.body);
    successResponse({ res, message: "login", data });
  },
);

router.post(
  "/signup",upload({}).single("image"),
  validation(signupSchema),
  async (req: Request, res: Response): Promise<void> => {
    let data = await authservice.signup(req.body, req.file as Express.Multer.File);
    successResponse({ res, message: "signup success", data });
  },
);

router.get(
  "/get-user-profile",
  auth,
  async (req: IRequest, res: Response, next: NextFunction) => {
    let data = await authservice.getMyProfile(req.userId as string);
    successResponse({ res, message: "profile", data });
  },
);

router.put("/verify-account", async (req: Request, res: Response) => {
  let data = await authservice.verifyAccount(req.body);
  successResponse({ res, message: "verification success", data });
});

router.post(
  "/generate-new-Access-token",
  async (req: Request, res: Response) => {
    let data = await authservice.generateAccessToken(req.body);
    successResponse({
      res,
      message: "access token generated successfully",
      data,
    });
  },
);

router.post("/logout", auth, async (req: Request, res: Response) => {
  let data = await authservice.logout(req.body.refreshToken);
  successResponse({ res, message: "logout success", data });
});

router.post("/forget-password", async (req: Request, res: Response) => {
  let data = await authservice.forgetPassword(req.body);
  successResponse({ res, message: "code sent" });
});
router.post("/reset-password", async (req: Request, res: Response) => {
  let data = await authservice.resetPassword(req.body);
  successResponse({ res, message: "your password reset successfully" });
});

router.post("/google-login", async (req: Request, res: Response) => {
  let data = await authservice.loginWithGoogle(req.body.idToken);
  successResponse({ res, message: "google login success", data });
});
router.patch("/update-profile", auth, async (req: IRequest, res: Response) => {
  let data = await authservice.updateProfile(req.userId as string, req.body);
  successResponse({ res, message: "profile updated", data });
});
router.post("/follow/:id", auth, async (req: IRequest, res: Response) => {
  let data = await authservice.followUser(
    req.userId as string,
    req.params.id as string,
  );
  successResponse({ res, message: "following", data });
});
router.post("/unfollow/:id", auth, async (req: IRequest, res: Response) => {
  let data = await authservice.UnFollowUser(
    req.userId as string,
    req.params.id as string,
  );
  successResponse({ res, message: "unfollowing", data });
});
router.post("/search", auth, async (req: IRequest, res: Response) => {
  let data = await authservice.searchUsersWithSuggestion(
    req.userId as string,
    req.query.keyword as string,
  );
  successResponse({ res, message: "done", data });
}); 


router.patch("/privacy", auth, async (req: IRequest, res: Response) => {
  const data = await authservice.updatePrivacy(req.userId as string, req.body.isPrivate);
  successResponse({ res, message: "privacy updated", data });
});

router.get("/user/:id", auth, async (req: IRequest, res: Response) => {
  const data = await authservice.getUserProfile(req.userId as string, req.params.id as string);
  successResponse({ res, message: "profile", data });
});


export default router;

/**
 * login //
 * signup
 * getUserById
 * verify Account
 * generate new access token
 * resend otp api
 * forget password
 * reset password
 *
 * user module
 *
 */
