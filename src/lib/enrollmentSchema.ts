import { z } from "zod";

export function buildEnrollmentSchema({required:r,email:e,phone:p,gdpr:g}:{required:string;email:string;phone:string;gdpr:string}) {
  return z.object({
    parent_name: z.string().trim().min(1, r).max(200),
    phone: z.string().trim().min(4, p).max(40),
    email: z.string().trim().email(e).max(255).optional().or(z.literal("")),
    child_name: z.string().trim().max(200).optional().or(z.literal("")),
    child_age: z.string().trim().max(40).optional().or(z.literal("")),
    desired_start: z.string().optional().or(z.literal("")),
    interest: z.enum(["preschool", "kindergarten", "both"]),
    message: z.string().trim().max(2000).optional().or(z.literal("")),
    gdpr_consent: z.literal(true, { error: g }),
  });
}
