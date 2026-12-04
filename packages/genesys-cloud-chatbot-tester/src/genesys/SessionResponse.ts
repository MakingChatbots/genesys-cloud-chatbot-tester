import type { SuccessResponse } from './Response.js';

export interface SessionResponseSuccessBody {
  connected: boolean;
  newSession: boolean;
  readOnly?: boolean;
}

export interface SessionResponse extends SuccessResponse<SessionResponseSuccessBody> {
  type: 'response';
  class: 'SessionResponse';
}
