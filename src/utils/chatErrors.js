import { ASSISTANT_NAME } from '../constants/branding';

const SCHOOL_PHONE = '021 555 2401';
const MARKETING_EMAIL = 'marketing@northshore.demo';

const FALLBACK_BY_CODE = {
  busy: `The assistant is busy right now. Please wait a moment and try again, or call the school on ${SCHOOL_PHONE}.`,
  unavailable: `The assistant is temporarily unavailable. Please try again shortly, or call the school on ${SCHOOL_PHONE}.`,
  forbidden: `This page cannot connect to ${ASSISTANT_NAME} from here. Please open the demoBot chat directly, or call ${SCHOOL_PHONE}.`,
  limit: `You've reached the conversation limit for this session. Please contact ${MARKETING_EMAIL} or call ${SCHOOL_PHONE}.`,
  invalid: `Something went wrong with that message. Please try again.`,
  empty: `Please type a question before sending.`,
  tooLong: `That message is too long. Please shorten it and try again.`,
  method: `Something went wrong. Please refresh the page and try again.`,
};

export function getAssistantErrorMessage(data) {
  if (data?.message) return data.message;
  if (data?.error && FALLBACK_BY_CODE[data.error]) return FALLBACK_BY_CODE[data.error];
  return `Something went wrong. Please try again, or call the school on ${SCHOOL_PHONE}.`;
}

export const CONNECTION_ERROR_MESSAGE =
  `We couldn't reach the assistant. Check your internet connection and try again, or call the school on ${SCHOOL_PHONE}.`;
