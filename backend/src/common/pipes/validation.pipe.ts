import {
  BadRequestException,
  ValidationPipe,
  type ValidationError,
} from '@nestjs/common';
import { getMetadataStorage } from 'class-validator';
import {
  apiError,
  ErrorCode,
  type ErrorDetail,
} from '../constants/error-codes.js';

const PARAM_NAMES: Record<string, readonly string[]> = {
  minLength: ['min'],
  maxLength: ['max'],
  min: ['min'],
  max: ['max'],
  length: ['min', 'max'],
  isIn: ['values'],
  isNotIn: ['values'],
  arrayMinSize: ['min'],
  arrayMaxSize: ['max'],
};

const readParams = (
  error: ValidationError,
  rule: string,
): Record<string, unknown> | undefined => {
  const names = PARAM_NAMES[rule];
  const target = error.target;

  if (!names || !target) {
    return undefined;
  }

  const metadata = getMetadataStorage()
    .getTargetValidationMetadatas(target.constructor, '', true, false)
    .find((item) => item.propertyName === error.property && item.name === rule);

  if (!metadata?.constraints) {
    return undefined;
  }

  return Object.fromEntries(
    names.map((name, index) => [name, metadata.constraints[index]]),
  );
};

const toDetails = (errors: ValidationError[], parentPath = ''): ErrorDetail[] =>
  errors.flatMap((error) => {
    const field = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    const own = Object.keys(error.constraints ?? {}).map((rule) => {
      const params = readParams(error, rule);
      return params ? { field, rule, params } : { field, rule };
    });

    return [...own, ...toDetails(error.children ?? [], field)];
  });

export const createValidationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    validationError: { target: true, value: false },
    exceptionFactory: (errors) =>
      new BadRequestException(
        apiError(
          ErrorCode.VALIDATION_FAILED,
          'Validation failed',
          toDetails(errors),
        ),
      ),
  });
