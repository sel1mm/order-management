export class InputValidationError extends Error {
  constructor(errors) {
    super(Object.values(errors)[0]);
    this.name = 'InputValidationError';
    this.status = 400;
    this.errors = errors;
  }
}
