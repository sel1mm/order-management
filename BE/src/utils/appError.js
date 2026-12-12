export class AppError extends Error {
  constructor(status, message) {
    super(message);

    if (!Number.isInteger(status) || status < 400 || status >= 500) {
      throw new TypeError("AppError requires a valid 4xx status.");
    }

    this.name = "AppError";
    this.status = status;
  }
}
