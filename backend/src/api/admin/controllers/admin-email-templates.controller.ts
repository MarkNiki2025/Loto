import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { NotificationEmailTemplatesService } from '../../notifications/email/notification-email-templates.service.js';
import {
  EmailBrandingDto,
  EmailTemplateRouteParamsDto,
  PreviewEmailTemplateDto,
  SaveEmailTemplateDto,
} from '../dto/email-template.dto.js';

@Roles(UserRole.ADMIN)
@Controller('admin/email-templates')
export class AdminEmailTemplatesController {
  constructor(private readonly templates: NotificationEmailTemplatesService) {}

  @Get()
  list() {
    return this.templates.list();
  }

  @Put(':type/:locale')
  save(
    @Param() params: EmailTemplateRouteParamsDto,
    @Body() dto: SaveEmailTemplateDto,
  ) {
    return this.templates.saveTemplate({
      notificationType: params.type,
      locale: params.locale,
      subject: dto.subject,
      body: dto.body,
      ctaLabel: dto.ctaLabel,
    });
  }

  @Delete(':type/:locale')
  reset(@Param() params: EmailTemplateRouteParamsDto) {
    return this.templates.resetTemplate(params.type, params.locale);
  }

  @Put('branding')
  saveBranding(@Body() dto: EmailBrandingDto) {
    return this.templates.saveBranding(dto);
  }

  @Delete('branding')
  resetBranding() {
    return this.templates.resetBranding();
  }

  @Post('preview')
  preview(@Body() dto: PreviewEmailTemplateDto) {
    return this.templates.preview(dto);
  }
}
