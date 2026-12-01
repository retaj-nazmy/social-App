import { Router } from "express";
import { CommentService } from "./comment.service";

import { IRequest } from "../../common/interface/request.interface";
import type { Response } from "express";
import { successResponse } from "../../common/exception/success.response";
import { auth } from "../../common/middleware/auth.middleware";
const router = Router();
const commentService = new CommentService();

router.post(
  "/create-comment/:postId",
  auth,
  async (req: IRequest, res: Response) => {
    const comment = await commentService.createComment(
      req.params.postId as string,
      req.userId as string,
      req.body.content,
    );
    return successResponse({ res, message: "comment created", data: comment });
  },
);

router.get(
  "/comments-for-an-post/:postId",
  auth,
  async (req: IRequest, res: Response) => {
    const comments = await commentService.getPostComments(
      req.params.postId as string,
    );
    return successResponse({ res, message: "done", data: comments });
  },
);

router.get(
  "/:postId/:commentId",
  auth,
  async (req: IRequest, res: Response) => {
    const comment = await commentService.getComment(
      req.params.postId as string,
      req.params.commentId as string,
    );
    return successResponse({ res, message: "done", data: comment });
  },
);
router.patch(
  "/:postId/:commentId",
  auth,
  async (req: IRequest, res: Response) => {
    const comment = await commentService.updateComment(
      req.params.postId as string,
      req.params.commentId as string,
      req.userId as string,
      req.body.content,
    );
    return successResponse({ res, message: "comment updated", data: comment });
  },
);

router.delete(
  "/:postId/:commentId",
  auth,
  async (req: IRequest, res: Response) => {
    await commentService.deleteComment(
      req.params.postId as string,
      req.params.commentId as string,
      req.userId as string,
    );
    return successResponse({ res, message: "comment deleted" });
  },
);
export default router;
