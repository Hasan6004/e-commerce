import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("ایمیل نامعتبر است"),
  password: z
    .string()
    .min(1, "لطفا رمز عبور را وارد کنید")
    .min(6, "طول رمز حداقل ۶ کاراکتر است"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
