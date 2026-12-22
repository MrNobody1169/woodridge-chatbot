import { ASSISTANT_NAME } from './branding.js';

const SCHOOL_PHONE = '021 555 2401';
const MARKETING_EMAIL = 'marketing@northshore.demo';

const MESSAGES = {
  busy: `The assistant is busy right now. Please wait a moment and try again, or call the school on ${SCHOOL_PHONE}.`,
  unavailable: `The assistant is temporarily unavailable. Please try again shortly, or call the school on ${SCHOOL_PHONE}.`,
  forbidden: `This page cannot connect to ${ASSISTANT_NAME} from here. Please open the demoBot chat directly, or call ${SCHOOL_PHONE}.`,
  limit: `You've reached the conversation limit for this session. Please contact ${MARKETING_EMAIL} or call ${SCHOOL_PHONE}.`,
  invalid: `Something went wrong with that message. Please try again.`,
  empty: `Please type a question before sending.`,
  tooLong: `That message is too long. Please shorten it and try again.`,
  method: `Something went wrong. Please refresh the page and try again.`,
};

/** @param {number} geminiStatus */
export function messageForGeminiStatus(geminiStatus) {
  if (geminiStatus === 429 || geminiStatus === 503) return MESSAGES.busy;
  if (geminiStatus === 502 || geminiStatus === 504) return MESSAGES.unavailable;
  return MESSAGES.unavailable;
}

/** @param {string} code */
export function messageForApiCode(code) {
  return MESSAGES[code] || MESSAGES.unavailable;
}

export function jsonError(res, httpStatus, code) {
  return res.status(httpStatus).json({
    error: code,
    message: messageForApiCode(code),
  });
}
