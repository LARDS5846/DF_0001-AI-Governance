import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { InformationType, ReviewDecision, UseCaseStatus } from './generated/prisma/client.js';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  health() {
    return { status: 'ok', application: 'DF_0001 API' };
  }

  @Post('areas')
  createArea(@Body() body: { name: string; description?: string }) {
    return this.appService.createArea(body);
  }

  @Get('areas')
  listAreas() {
    return this.appService.listAreas();
  }

  @Post('tools')
  createTool(@Body() body: { name: string; vendor?: string; description?: string }) {
    return this.appService.createTool(body);
  }

  @Get('tools')
  listTools() {
    return this.appService.listTools();
  }

  @Post('use-cases')
  createUseCase(
    @Body()
    body: {
      title: string;
      description: string;
      informationType: InformationType;
      areaId: string;
      toolId: string;
    },
  ) {
    return this.appService.createUseCase(body);
  }

  @Get('use-cases')
  listUseCases(@Query('status') status?: UseCaseStatus) {
    return this.appService.listUseCases(status);
  }

  @Post('use-cases/:id/submit')
  submitUseCase(@Param('id') id: string) {
    return this.appService.submitUseCase(id);
  }

  @Post('use-cases/:id/reviews')
  reviewUseCase(
    @Param('id') id: string,
    @Body()
    body: {
      decision: ReviewDecision;
      comment: string;
      reviewerName: string;
    },
  ) {
    return this.appService.reviewUseCase(id, body);
  }
}
