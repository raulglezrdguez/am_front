import { toast } from "sonner";

export const notify = {
  success(message: string | undefined, fallback: string) {
    toast.success(message ?? fallback);
  },
  error(message: string | undefined, fallback: string) {
    toast.error(message ?? fallback);
  },
};
