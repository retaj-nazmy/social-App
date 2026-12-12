import z, { email } from "zod";

export const signupSchema = {
  body: z
    .object({
      name: z.string(),
      email: z.string().email(),
      password: z.string().min(6),
      confirmPassword: z.string().min(6),
      // age:z.number().min(12).max(70),
      phone: z.string()
    })
    .superRefine((data, ctx) => {
      if (data.password != data.confirmPassword) {
        ctx.addIssue({
          code: "custom",
          message: "password and confirm password not match",
        });
      }
    }),
  //   params: z.object({
  //     id: z.string(),
  //   }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
};
