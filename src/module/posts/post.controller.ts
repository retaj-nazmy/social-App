import { Router } from "express";
import { PostService } from "./post.service";
import { IRequest } from "../../common/interface/request.interface";
import type { Response } from "express";
import { auth } from "../../common/middleware/auth.middleware";
import { successResponse } from "../../common/exception/success.response";
const router = Router();
const postService = new PostService();

router.post("/create-post", auth, async (req: IRequest, res: Response) => {
  const post = await postService.createPost(req.body, req.userId as string);
  return successResponse({ res, message: "post created", data: post });
});

router.get("/get-my-posts", auth, async (req: IRequest, res: Response) => {
  const posts = await postService.getAllPosts(req.userId as string);
  return successResponse({ res, message: "done", data: posts });
});
router.get("/:postId", auth, async (req: IRequest, res: Response) => {
  const post = await postService.getPost(req.params.postId as string);
  return successResponse({ res, message: "done", data: post });
});

router.patch("/:postId", auth, async (req: IRequest, res: Response) => {
  const post = await postService.updatePost(
    req.params.postId as string,
    req.userId as string,
    req.body.content,
  );
  return successResponse({ res, message: "post updated", data: post });
});

router.delete("/:postId", auth, async (req: IRequest, res: Response) => {
  await postService.deletePost(
    req.params.postId as string,
    req.userId as string,
  );
  return successResponse({ res, message: "post deleted" });
});
export default router;
