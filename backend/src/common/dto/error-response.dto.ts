export class ErrorDetailDto {
  field: string;
  rule: string;
  params?: Record<string, unknown>;
}

export class ErrorResponseDto {
  statusCode: number;
  code: string;
  message: string;
  details?: ErrorDetailDto[];
}
