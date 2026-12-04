import { isApiError } from '@/lib/api';

/** Readable text for a failed professional read or write. Rule messages come from the API. */
export function professionalErrorText(error: unknown): string {
  if (isApiError(error)) {
    switch (error.code) {
      case 'CONFLICT':
      case 'UNPROCESSABLE':
        return error.message;
      case 'VALIDATION_ERROR':
        return error.details.length > 0
          ? `Check these fields: ${error.details.map((d) => `${d.path} (${d.message})`).join('; ')}`
          : 'Some fields are not valid.';
      case 'FORBIDDEN':
        return 'Only platform admins can manage professionals.';
      case 'NOT_FOUND':
        return 'This profile no longer exists. Go back to the list.';
      case 'NETWORK_ERROR':
        return 'Could not reach the server. Check your connection and try again.';
      default:
        if (error.requestId) return `Something went wrong. Request id: ${error.requestId}`;
    }
  }
  return 'Something went wrong. Try again.';
}
