import { toast } from 'sonner';

/**
 * Toasts for successful actions, validation problems, request failures and page load failures.
 * The message doubles as the toast id, so repeated errors do not stack up (for example, failed
 * autosaves show one toast at a time).
 */
export const notify = {
  success: (message: string) => toast.success(message, { id: message }),
  error: (message: string, options?: { retry?: () => void }) =>
    toast.error(message, {
      id: message,
      ...(options?.retry ? { action: { label: 'Try again', onClick: options.retry } } : {}),
    }),
};
