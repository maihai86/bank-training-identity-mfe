import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from './api-error.model';

@Injectable({ providedIn: 'root' })
export class ErrorHandlerService {
  /**
   * Extracts a user-friendly Vietnamese message from an HTTP error response.
   * Falls back to a generic message if the error body doesn't match ApiError shape.
   */
  extractMessage(error: HttpErrorResponse): string {
    const body = error.error as Partial<ApiError> | null;

    if (body?.message) {
      return body.message;
    }

    switch (error.status) {
      case 400: return 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.';
      case 401: return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
      case 403: return 'Bạn không có quyền thực hiện thao tác này.';
      case 404: return 'Không tìm thấy thông tin yêu cầu.';
      case 409: return 'Dữ liệu đã tồn tại trong hệ thống.';
      case 429: return 'Quá nhiều yêu cầu. Vui lòng thử lại sau.';
      case 500:
      case 502:
      case 503: return 'Hệ thống đang gặp sự cố. Vui lòng thử lại sau ít phút.';
      default:  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
    }
  }

  extractCode(error: HttpErrorResponse): string | null {
    const body = error.error as Partial<ApiError> | null;
    return body?.code ?? null;
  }
}
