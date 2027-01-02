import { redirect } from "next/navigation";
import { course } from "@/data/site";

export default function RegisterInterestPage() {
  redirect(course.href);
}
