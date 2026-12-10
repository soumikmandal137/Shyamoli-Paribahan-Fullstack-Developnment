import { toast as sonnerToast } from "sonner";

type Options = Parameters<typeof sonnerToast.success>[1];

function toastId(kind: string, message: string, options?: Options) {
  const description = typeof options?.description === "string" ? options.description : "";
  return `${kind}:${message}:${description}`;
}

export const toast = {
  success(message: string, options?: Options) {
    return sonnerToast.success(message, {
      ...options,
      id: options?.id ?? toastId("success", message, options),
    });
  },
  error(message: string, options?: Options) {
    return sonnerToast.error(message, {
      ...options,
      id: options?.id ?? toastId("error", message, options),
    });
  },
};
