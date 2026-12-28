import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateContent() {
  revalidateTag("content");
  revalidatePath("/", "layout");
}