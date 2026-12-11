import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ErrorCode,
  type ErrorDetail,
  type ErrorResponseBody,
} from '../constants/error-codes.js';

const DEFAULT_CODES: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ErrorCode.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ErrorCode.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ErrorCode.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ErrorCode.NOT_FOUND,
  [HttpStatus.CONFLICT]: ErrorCode.CONFLICT,
  [HttpStatus.PAYLOAD_TOO_LARGE]: ErrorCode.BAD_REQUEST,
  [HttpStatus.TOO_MANY_REQUESTS]: ErrorCode.TOO_MANY_REQUESTS,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() !== 'http') {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
      return;
    }

    const body = this.toBody(exception);

    if (body.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    host
      .switchToHttp()
      .getResponse<Response>()
      .status(body.statusCode)
      .json(body);
  }

  private toBody(exception: unknown): ErrorResponseBody {
    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    const clientErrorStatus = this.readClientErrorStatus(exception);

    if (clientErrorStatus) {
      return {
        statusCode: clientErrorStatus,
        code: this.defaultCode(clientErrorStatus),
        message: exception instanceof Error ? exception.message : 'Bad request',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Internal server error',
    };
  }

  private fromHttpException(exception: HttpException): ErrorResponseBody {
    const statusCode = exception.getStatus();
    const response = exception.getResponse();
    const payload = isRecord(response) ? response : { message: response };

    const body: ErrorResponseBody = {
      statusCode,
      code:
        typeof payload.code === 'string'
          ? payload.code
          : this.defaultCode(statusCode),
      message: this.readMessage(payload.message, exception.message),
    };

    if (Array.isArray(payload.details)) {
      body.details = payload.details as ErrorDetail[];
    }

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      body.code = ErrorCode.INTERNAL_ERROR;
      body.message = 'Internal server error';
    }

    return body;
  }

  private readClientErrorStatus(exception: unknown): number | undefined {
    if (!isRecord(exception)) {
      return undefined;
    }

    const status = exception.status ?? exception.statusCode;

    return typeof status === 'number' && status >= 400 && status < 500
      ? status
      : undefined;
  }

  private readMessage(message: unknown, fallback: string): string {
    if (typeof message === 'string') {
      return message;
    }

    if (Array.isArray(message)) {
      return message.filter((item) => typeof item === 'string').join('; ');
    }

    return fallback;
  }

  private defaultCode(statusCode: number): ErrorCode {
    return (
      DEFAULT_CODES[statusCode] ??
      (statusCode >= 500 ? ErrorCode.INTERNAL_ERROR : ErrorCode.BAD_REQUEST)
    );
  }
}
