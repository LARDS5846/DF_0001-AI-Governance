import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InformationType, ReviewDecision, UseCaseStatus } from './generated/prisma/client.js';
import { PrismaService } from './prisma/prisma.service.js';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  createArea(data: { name: string; description?: string }) {
    return this.prisma.area.create({ data });
  }

  listAreas() {
    return this.prisma.area.findMany({ orderBy: { name: 'asc' } });
  }

  createTool(data: { name: string; vendor?: string; description?: string }) {
    return this.prisma.tool.create({ data });
  }

  listTools() {
    return this.prisma.tool.findMany({ orderBy: { name: 'asc' } });
  }

  createUseCase(data: {
    title: string;
    description: string;
    informationType: InformationType;
    areaId: string;
    toolId: string;
  }) {
    return this.prisma.useCase.create({
      data,
      include: { area: true, tool: true, reviews: true },
    });
  }

  listUseCases(status?: UseCaseStatus) {
    return this.prisma.useCase.findMany({
      where: status ? { status } : {},
      include: { area: true, tool: true, reviews: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async submitUseCase(id: string) {
    const useCase = await this.prisma.useCase.findUnique({ where: { id } });
    if (!useCase) throw new NotFoundException('Caso de uso não encontrado.');
    if (useCase.status !== UseCaseStatus.RASCUNHO) {
      throw new BadRequestException('Somente rascunhos podem ser enviados para análise.');
    }

    return this.prisma.useCase.update({
      where: { id },
      data: { status: UseCaseStatus.EM_ANALISE },
    });
  }

  async reviewUseCase(
    id: string,
    data: { decision: ReviewDecision; comment: string; reviewerName: string },
  ) {
    const useCase = await this.prisma.useCase.findUnique({ where: { id } });
    if (!useCase) throw new NotFoundException('Caso de uso não encontrado.');
    if (useCase.status !== UseCaseStatus.EM_ANALISE) {
      throw new BadRequestException('Somente casos em análise podem ser revisados.');
    }
    if (!data.comment?.trim() || !data.reviewerName?.trim()) {
      throw new BadRequestException('Revisor e comentário são obrigatórios.');
    }

    const status =
      data.decision === ReviewDecision.APROVADO
        ? UseCaseStatus.APROVADO
        : UseCaseStatus.REJEITADO;

    return this.prisma.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          ...data,
          comment: data.comment.trim(),
          reviewerName: data.reviewerName.trim(),
          useCaseId: id,
        },
      });

      const updated = await tx.useCase.update({
        where: { id },
        data: { status },
        include: { area: true, tool: true, reviews: true },
      });

      return { useCase: updated, review };
    });
  }
}
