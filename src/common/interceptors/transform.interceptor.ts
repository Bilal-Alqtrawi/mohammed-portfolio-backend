import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ResponseFormat<T> {
  success: boolean;
  message: string;
  data: T | null;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ResponseFormat<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ResponseFormat<T>> {
    return next.handle().pipe(
      map((res: unknown) => {
        let message = 'تمت العملية بنجاح';
        let data = res as T;

        if (res && typeof res === 'object' && !Array.isArray(res)) {
          const resObj = res as Record<string, unknown>;
          if (typeof resObj.message === 'string') {
            message = resObj.message;
          }
          if ('data' in resObj) {
            data = resObj.data as T;
          }
        }

        return {
          success: true,
          message,
          data: data ?? null,
        };
      }),
    );
  }
}
