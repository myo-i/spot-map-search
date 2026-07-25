import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

interface ErrorBody {
  statusCode: number;
  message: string;
  error: string;
  [key: string]: unknown;
}

// 全エラーを { statusCode, message, error } に統一し、500系では内部情報を漏らさない
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    const body = this.buildBody(exception);

    if (body.statusCode >= 500) {
      const stack = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error(`${body.statusCode} ${body.message}`, stack);
    } else {
      this.logger.warn(`${body.statusCode} ${body.message}`);
    }

    response.status(body.statusCode).json(body);
  }

  private buildBody(exception: unknown): ErrorBody {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();
      if (typeof raw === 'string') {
        return { statusCode: status, message: raw, error: exception.name };
      }
      const rawBody = raw as Record<string, unknown>;
      return {
        ...rawBody,
        statusCode: status,
        message: this.toMessageString(rawBody.message) ?? exception.name,
        error: typeof rawBody.error === 'string' ? rawBody.error : exception.name,
      };
    }
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      error: 'Internal Server Error',
    };
  }

  private toMessageString(message: unknown): string | null {
    if (typeof message === 'string') {
      return message;
    }
    if (Array.isArray(message)) {
      return message.filter((item): item is string => typeof item === 'string').join('; ');
    }
    return null;
  }
}
