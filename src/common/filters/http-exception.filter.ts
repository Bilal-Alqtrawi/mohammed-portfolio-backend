import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

interface CustomError {
  http_code?: number;
  message?: string;
  error?: {
    http_code?: number;
    message?: string;
  };
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = 'حدث خطأ غير متوقع في السيرفر';

    // 1. أخطاء NestJS الرسمية
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const resObj = exceptionResponse as Record<string, unknown>;
        if (Array.isArray(resObj.message)) {
          message = resObj.message.map(String).join(' - ');
        } else if (typeof resObj.message === 'string') {
          message = resObj.message;
        }
      }
    } else if (typeof exception === 'object' && exception !== null) {
      const err = exception as CustomError;

      // 2. أخطاء Cloudinary المباشرة
      if (err.http_code || err.error?.http_code) {
        status = err.http_code || err.error?.http_code || 400;
        message =
          err.message ||
          err.error?.message ||
          'حدث خطأ أثناء رفع الملف إلى Cloudinary';
      }
      // 3. أخطاء JavaScript العامة والـ Database
      else if (err.message) {
        message = err.message;
      }
    }

    // طباعة الخطأ في Terminal السيرفر للمتابعة
    const errStack = exception instanceof Error ? exception.stack : undefined;
    this.logger.error(`Status: ${status} | Error: ${message}`, errStack);

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
    });
  }
}
