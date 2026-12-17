import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let controller: AppController;

  const mockService = {
    createArea: vi.fn(),
    listAreas: vi.fn(),
    createTool: vi.fn(),
    listTools: vi.fn(),
    createUseCase: vi.fn(),
    listUseCases: vi.fn(),
    submitUseCase: vi.fn(),
    reviewUseCase: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AppService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<AppController>(AppController);
  });

  it('deve retornar o status da API', () => {
    expect(controller.health()).toEqual({
      status: 'ok',
      application: 'DF_0001 API',
    });
  });

  it('deve cadastrar uma área', () => {
    const data = { name: 'Tecnologia', description: 'Área de TI' };
    mockService.createArea.mockReturnValue(data);

    expect(controller.createArea(data)).toEqual(data);
    expect(mockService.createArea).toHaveBeenCalledWith(data);
  });

  it('deve listar áreas', () => {
    mockService.listAreas.mockReturnValue([]);

    expect(controller.listAreas()).toEqual([]);
    expect(mockService.listAreas).toHaveBeenCalled();
  });

  it('deve cadastrar uma ferramenta', () => {
    const data = { name: 'ChatGPT', vendor: 'OpenAI' };
    mockService.createTool.mockReturnValue(data);

    expect(controller.createTool(data)).toEqual(data);
    expect(mockService.createTool).toHaveBeenCalledWith(data);
  });

  it('deve listar ferramentas', () => {
    mockService.listTools.mockReturnValue([]);

    expect(controller.listTools()).toEqual([]);
    expect(mockService.listTools).toHaveBeenCalled();
  });

  it('deve cadastrar um caso de uso', () => {
    const data = {
      title: 'Automação',
      description: 'Automatizar documentação',
      informationType: 'INTERNA',
      areaId: 'area-id',
      toolId: 'tool-id',
    };

    mockService.createUseCase.mockReturnValue(data);

    expect(controller.createUseCase(data)).toEqual(data);
    expect(mockService.createUseCase).toHaveBeenCalledWith(data);
  });

  it('deve listar casos de uso com filtro de status', () => {
    mockService.listUseCases.mockReturnValue([]);

    expect(controller.listUseCases('APROVADO' as any)).toEqual([]);
    expect(mockService.listUseCases).toHaveBeenCalledWith('APROVADO');
  });

  it('deve enviar um caso de uso para análise', () => {
    mockService.submitUseCase.mockReturnValue({ status: 'EM_ANALISE' });

    expect(controller.submitUseCase('caso-id')).toEqual({
      status: 'EM_ANALISE',
    });
    expect(mockService.submitUseCase).toHaveBeenCalledWith('caso-id');
  });

  it('deve registrar uma revisão', () => {
    const data = {
      decision: 'REJEITADO',
      comment: 'Não atende às diretrizes',
      reviewerName: 'Responsável pela Governança',
    };

    mockService.reviewUseCase.mockReturnValue(data);

    expect(controller.reviewUseCase('caso-id', data)).toEqual(data);
    expect(mockService.reviewUseCase).toHaveBeenCalledWith('caso-id', data);
  });
});

