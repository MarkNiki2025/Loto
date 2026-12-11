import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  getSchemaPath,
  type OpenAPIObject,
  SwaggerModule,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto.js';
import type { SwaggerConfig } from './types/types.js';

const DEFAULT_PATH = 'docs';
const BEARER_AUTH = 'bearer';
const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;
const CONTROLLER_SUFFIX = /Controller$/;

const ERROR_RESPONSES: Record<string, string> = {
  '400': 'Validation failed or bad request',
  '401': 'Missing or invalid access token',
  '403': 'Not allowed for this user or role',
  '404': 'Resource not found',
  '409': 'Conflict with the current state',
};

export const swaggerConfig = (): SwaggerConfig => ({
  enabled: process.env.SWAGGER_ENABLED !== 'false',
  path: process.env.SWAGGER_PATH ?? DEFAULT_PATH,
});

const tagFromOperationId = (operationId: string | undefined): string | undefined =>
  operationId?.split('_')[0]?.replace(CONTROLLER_SUFFIX, '');

const applyConventions = (document: OpenAPIObject): OpenAPIObject => {
  const errorSchema = { $ref: getSchemaPath(ErrorResponseDto) };

  for (const pathItem of Object.values(document.paths)) {
    for (const method of HTTP_METHODS) {
      const operation = pathItem[method];
      if (!operation) {
        continue;
      }

      const tag = tagFromOperationId(operation.operationId);
      if (!operation.tags?.length && tag) {
        operation.tags = [tag];
      }

      for (const [status, description] of Object.entries(ERROR_RESPONSES)) {
        operation.responses[status] ??= {
          description,
          content: { 'application/json': { schema: errorSchema } },
        };
      }
    }
  }

  return document;
};

export const setupSwagger = (app: INestApplication): void => {
  const config = swaggerConfig();

  if (!config.enabled) {
    return;
  }

  const options = new DocumentBuilder()
    .setTitle('LiveBid API')
    .setDescription('Online auction backend')
    .setVersion('1.0')
    .addBearerAuth(undefined, BEARER_AUTH)
    .addSecurityRequirements(BEARER_AUTH)
    .build();

  const document = SwaggerModule.createDocument(app, options, {
    extraModels: [ErrorResponseDto],
  });

  SwaggerModule.setup(config.path, app, applyConventions(document), {
    swaggerOptions: { persistAuthorization: true },
  });
};
