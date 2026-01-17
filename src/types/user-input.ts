export interface UserInput {
  text: string;
  sanitized: string;
}

export interface InputValidationResult {
  valid: boolean;
  error?: string;
}
