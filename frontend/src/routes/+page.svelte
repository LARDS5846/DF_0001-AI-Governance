<script lang="ts">
  import { onMount } from 'svelte';

  const API = 'http://localhost:3000';

  type Area = { id: string; name: string; description?: string };
  type Tool = { id: string; name: string; vendor?: string; description?: string };
  type Review = {
    id: string;
    decision: string;
    comment: string;
    reviewerName: string;
    createdAt: string;
  };
  type UseCase = {
    id: string;
    title: string;
    description: string;
    informationType: string;
    status: string;
    areaId: string;
    toolId: string;
    area: Area;
    tool: Tool;
    reviews: Review[];
    createdAt: string;
  };

  let areas: Area[] = $state([]);
  let tools: Tool[] = $state([]);
  let cases: UseCase[] = $state([]);
  let loading = $state(true);
  let error = $state('');
  let success = $state('');
  let filter = $state('TODOS');
  let section = $state('dashboard');

  let areaName = $state('');
  let areaDescription = $state('');
  let toolName = $state('');
  let toolVendor = $state('');
  let toolDescription = $state('');

  let title = $state('');
  let description = $state('');
  let informationType = $state('INTERNA');
  let areaId = $state('');
  let toolId = $state('');

  let reviewId = '';
  let reviewerName = $state('');
  let reviewComment = $state('');
  let reviewDecision = $state('APROVADO');

  let showReview = $state(false);

  let filteredCases = $derived(filter === 'TODOS'
    ? cases
    : cases.filter((item) => item.status === filter));

  let pendingCount = $derived(cases.filter((item) => item.status === 'EM_ANALISE').length);
  let approvedCount = $derived(cases.filter((item) => item.status === 'APROVADO').length);
  let rejectedCount = $derived(cases.filter((item) => item.status === 'REJEITADO').length);
  let draftCount = $derived(cases.filter((item) => item.status === 'RASCUNHO').length);

  async function request(path: string, options: RequestInit = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const result = await response.json().catch(() => null);
      throw new Error(result?.message || `Erro na API: ${response.status}`);
    }

    return response.json();
  }

  async function loadData() {
    loading = true;
    error = '';

    try {
      const [areaData, toolData, caseData] = await Promise.all([
        request('/areas'),
        request('/tools'),
        request('/use-cases')
      ]);

      areas = areaData;
      tools = toolData;
      cases = caseData;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Não foi possível carregar os dados.';
    } finally {
      loading = false;
    }
  }

  async function runAction(action: () => Promise<void>, message: string) {
    error = '';
    success = '';

    try {
      await action();
      success = message;
      await loadData();
    } catch (e) {
      error = e instanceof Error ? e.message : 'Ocorreu um erro.';
    }
  }

  async function createArea(event: SubmitEvent) {
    event.preventDefault();
    await runAction(async () => {
      await request('/areas', {
        method: 'POST',
        body: JSON.stringify({ name: areaName, description: areaDescription })
      });
      areaName = '';
      areaDescription = '';
    }, 'Área cadastrada com sucesso!');
  }

  async function createTool(event: SubmitEvent) {
    event.preventDefault();
    await runAction(async () => {
      await request('/tools', {
        method: 'POST',
        body: JSON.stringify({
          name: toolName,
          vendor: toolVendor,
          description: toolDescription
        })
      });
      toolName = '';
      toolVendor = '';
      toolDescription = '';
    }, 'Ferramenta cadastrada com sucesso!');
  }

  async function createCase(event: SubmitEvent) {
    event.preventDefault();

    await runAction(async () => {
      await request('/use-cases', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          informationType,
          areaId,
          toolId
        })
      });

      title = '';
      description = '';
      informationType = 'INTERNA';
      areaId = '';
      toolId = '';
      section = 'cases';
    }, 'Caso de uso cadastrado com sucesso!');
  }

  async function submitCase(id: string) {
    await runAction(async () => {
      await request(`/use-cases/${id}/submit`, { method: 'POST' });
    }, 'Caso enviado para análise!');
  }

  function openReview(id: string, decision: string) {
    reviewId = id;
    reviewDecision = decision;
    reviewerName = '';
    reviewComment = '';
    showReview = true;
  }

  async function saveReview(event: SubmitEvent) {
    event.preventDefault();

    await runAction(async () => {
      await request(`/use-cases/${reviewId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          decision: reviewDecision,
          reviewerName,
          comment: reviewComment
        })
      });

      showReview = false;
    }, reviewDecision === 'APROVADO'
      ? 'Caso aprovado com sucesso!'
      : 'Caso rejeitado com sucesso!');
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString('pt-BR');
  }

  function statusLabel(status: string) {
    const labels: Record<string, string> = {
      RASCUNHO: 'Rascunho',
      EM_ANALISE: 'Em análise',
      APROVADO: 'Aprovado',
      REJEITADO: 'Rejeitado'
    };
    return labels[status] || status;
  }

  onMount(loadData);
</script>

<svelte:head>
  <title>DF_0001 | Gestão de Casos de Uso de IA</title>
  <meta name="description" content="Plataforma de gestão e governança de casos de uso de inteligência artificial." />
</svelte:head>

<div class="app-shell">
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-icon">AI</div>
      <div>
        <strong>DF_0001</strong>
        <small>AI Governance</small>
      </div>
    </div>

    <div class="nav-label">MENU PRINCIPAL</div>
    <button class:active={section === 'dashboard'} onclick={() => section = 'dashboard'}>▦ <span>Dashboard</span></button>
    <button class:active={section === 'cases'} onclick={() => section = 'cases'}>▤ <span>Casos de uso</span></button>
    <button class:active={section === 'new'} onclick={() => section = 'new'}>＋ <span>Novo caso de uso</span></button>

    <div class="nav-label">CADASTROS</div>
    <button class:active={section === 'areas'} onclick={() => section = 'areas'}>▧ <span>Áreas</span></button>
    <button class:active={section === 'tools'} onclick={() => section = 'tools'}>⚙ <span>Ferramentas</span></button>

    <div class="sidebar-bottom">
      <div class="connection"><span></span> API conectada</div>
      <small>DF_0001 · Versão 1.0</small>
    </div>
  </aside>

  <main class="main">
    <header class="topbar">
      <div>
        <div class="breadcrumb">DF_0001 / <span>{section === 'dashboard' ? 'Dashboard' : section === 'cases' ? 'Casos de uso' : section === 'new' ? 'Novo cadastro' : section === 'areas' ? 'Áreas' : 'Ferramentas'}</span></div>
        <h1>{section === 'dashboard' ? 'Visão geral' : section === 'cases' ? 'Casos de uso' : section === 'new' ? 'Novo caso de uso' : section === 'areas' ? 'Áreas' : 'Ferramentas'}</h1>
      </div>
      <button class="refresh" onclick={loadData}>↻ Atualizar dados</button>
    </header>

    {#if error}
      <div class="alert error">{error}</div>
    {/if}
    {#if success}
      <div class="alert success">{success}</div>
    {/if}

    {#if loading}
      <div class="loading">Carregando dados da plataforma...</div>
    {:else if section === 'dashboard'}
      <div class="welcome">
        <div>
          <div class="eyebrow">GOVERNANÇA DE INTELIGÊNCIA ARTIFICIAL</div>
          <h2>Controle e transparência<br />no uso da IA.</h2>
          <p>Acompanhe solicitações, avaliações e aprovações de casos de uso.</p>
        </div>
        <div class="welcome-symbol">✳</div>
      </div>

      <div class="stats">
        <div class="stat"><div class="stat-top">Total de casos <span>▤</span></div><strong>{cases.length}</strong><small>Casos registrados</small></div>
        <div class="stat"><div class="stat-top">Em análise <span>◷</span></div><strong>{pendingCount}</strong><small>Aguardando avaliação</small></div>
        <div class="stat"><div class="stat-top">Aprovados <span>✓</span></div><strong>{approvedCount}</strong><small>Casos autorizados</small></div>
        <div class="stat"><div class="stat-top">Rejeitados <span>×</span></div><strong>{rejectedCount}</strong><small>Casos não autorizados</small></div>
      </div>

      <section class="panel">
        <div class="panel-heading">
          <div><h3>Casos recentes</h3><p>Acompanhe os últimos registros da plataforma.</p></div>
          <button class="text-button" onclick={() => section = 'cases'}>Ver todos →</button>
        </div>
        {#if cases.length === 0}
          <div class="empty">Nenhum caso cadastrado ainda.</div>
        {:else}
          <div class="table-wrap">
            <table>
              <thead><tr><th>CASO DE USO</th><th>ÁREA</th><th>FERRAMENTA</th><th>STATUS</th><th>DATA</th></tr></thead>
              <tbody>
                {#each cases.slice(0, 5) as item}
                  <tr>
                    <td><strong>{item.title}</strong><small>{item.informationType}</small></td>
                    <td>{item.area?.name}</td>
                    <td>{item.tool?.name}</td>
                    <td><span class="status {item.status.toLowerCase()}">{statusLabel(item.status)}</span></td>
                    <td>{formatDate(item.createdAt)}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </section>

      <div class="quick-stats">
        <div class="mini-panel"><span>Áreas cadastradas</span><strong>{areas.length}</strong></div>
        <div class="mini-panel"><span>Ferramentas cadastradas</span><strong>{tools.length}</strong></div>
        <div class="mini-panel"><span>Rascunhos</span><strong>{draftCount}</strong></div>
      </div>

    {:else if section === 'cases'}
      <section class="panel">
        <div class="panel-heading">
          <div><h3>Todos os casos de uso</h3><p>Consulte e gerencie as solicitações de utilização de IA.</p></div>
          <button class="primary" onclick={() => section = 'new'}>＋ Novo caso</button>
        </div>

        <div class="filters">
          <label for="statusFilter">Filtrar por status</label>
          <select id="statusFilter" bind:value={filter}>
            <option value="TODOS">Todos os status</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="EM_ANALISE">Em análise</option>
            <option value="APROVADO">Aprovado</option>
            <option value="REJEITADO">Rejeitado</option>
          </select>
        </div>

        {#if filteredCases.length === 0}
          <div class="empty">Nenhum caso encontrado para este filtro.</div>
        {:else}
          <div class="table-wrap">
            <table>
              <thead><tr><th>CASO DE USO</th><th>ÁREA / FERRAMENTA</th><th>STATUS</th><th>DATA</th><th>AÇÕES</th></tr></thead>
              <tbody>
                {#each filteredCases as item}
                  <tr>
                    <td><strong>{item.title}</strong><small>{item.informationType}</small></td>
                    <td>{item.area?.name}<small>{item.tool?.name}</small></td>
                    <td><span class="status {item.status.toLowerCase()}">{statusLabel(item.status)}</span></td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <div class="actions">
                        {#if item.status === 'RASCUNHO'}
                          <button class="small-button" onclick={() => submitCase(item.id)}>Enviar</button>
                        {:else if item.status === 'EM_ANALISE'}
                          <button class="small-button approve" onclick={() => openReview(item.id, 'APROVADO')}>Aprovar</button>
                          <button class="small-button reject" onclick={() => openReview(item.id, 'REJEITADO')}>Rejeitar</button>
                        {:else}
                          <span class="muted">Concluído</span>
                        {/if}
                      </div>
                    </td>
                  </tr>
                  {#if item.reviews?.length}
                    <tr class="review-row">
                      <td colspan="5">
                        <strong>Histórico de revisão</strong>
                        {#each item.reviews as review}
                          <div class="review-entry">
                            <span class="status {review.decision.toLowerCase()}">{statusLabel(review.decision)}</span>
                            <span>{review.reviewerName}</span>
                            <span>{review.comment}</span>
                            <span>{formatDate(review.createdAt)}</span>
                          </div>
                        {/each}
                      </td>
                    </tr>
                  {/if}
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </section>

    {:else if section === 'new'}
      <section class="panel form-panel">
        <div class="panel-heading"><div><h3>Registrar caso de uso</h3><p>Preencha os dados para documentar uma utilização de inteligência artificial.</p></div></div>
        <form onsubmit={createCase}>
          <label for="caseTitle">Título do caso *</label>
          <input id="caseTitle" bind:value={title} required placeholder="Ex.: Automação de relatórios" />

          <label for="caseDescription">Descrição *</label>
          <textarea id="caseDescription" bind:value={description} required rows="4" placeholder="Descreva o objetivo e como a IA será utilizada."></textarea>

          <div class="form-grid">
            <div><label for="infoType">Classificação da informação *</label>
              <select id="infoType" bind:value={informationType}>
                <option value="PUBLICA">Pública</option>
                <option value="INTERNA">Interna</option>
                <option value="PESSOAL">Pessoal</option>
                <option value="CONFIDENCIAL">Confidencial</option>
              </select>
            </div>
            <div><label for="areaSelect">Área responsável *</label>
              <select id="areaSelect" bind:value={areaId} required>
                <option value="" disabled>Selecione uma área</option>
                {#each areas as area}<option value={area.id}>{area.name}</option>{/each}
              </select>
            </div>
            <div><label for="toolSelect">Ferramenta de IA *</label>
              <select id="toolSelect" bind:value={toolId} required>
                <option value="" disabled>Selecione uma ferramenta</option>
                {#each tools as tool}<option value={tool.id}>{tool.name}</option>{/each}
              </select>
            </div>
          </div>

          {#if areas.length === 0 || tools.length === 0}
            <div class="alert error">Cadastre pelo menos uma área e uma ferramenta antes de criar um caso.</div>
          {/if}
          <div class="form-actions">
            <button type="button" class="secondary" onclick={() => section = 'cases'}>Cancelar</button>
            <button type="submit" class="primary" disabled={areas.length === 0 || tools.length === 0}>Salvar como rascunho</button>
          </div>
        </form>
      </section>

    {:else if section === 'areas'}
      <section class="panel form-panel">
        <div class="panel-heading"><div><h3>Cadastrar área</h3><p>Gerencie as áreas responsáveis pelos casos de uso.</p></div></div>
        <form onsubmit={createArea}>
          <label for="areaName">Nome da área *</label>
          <input id="areaName" bind:value={areaName} required placeholder="Ex.: Tecnologia" />
          <label for="areaDesc">Descrição</label>
          <textarea id="areaDesc" bind:value={areaDescription} rows="2" placeholder="Descreva a responsabilidade da área."></textarea>
          <div class="form-actions"><button class="primary" type="submit">Cadastrar área</button></div>
        </form>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><h3>Áreas cadastradas</h3><p>{areas.length} registro(s)</p></div></div>
        {#each areas as area}
          <div class="list-item"><div><strong>{area.name}</strong><small>{area.description || 'Sem descrição'}</small></div><span class="muted">Ativa</span></div>
        {/each}
      </section>

    {:else if section === 'tools'}
      <section class="panel form-panel">
        <div class="panel-heading"><div><h3>Cadastrar ferramenta</h3><p>Registre as ferramentas de inteligência artificial utilizadas.</p></div></div>
        <form onsubmit={createTool}>
          <label for="toolName">Nome da ferramenta *</label>
          <input id="toolName" bind:value={toolName} required placeholder="Ex.: ChatGPT" />
          <label for="toolVendor">Fornecedor</label>
          <input id="toolVendor" bind:value={toolVendor} placeholder="Ex.: OpenAI" />
          <label for="toolDesc">Descrição</label>
          <textarea id="toolDesc" bind:value={toolDescription} rows="2" placeholder="Descreva a ferramenta."></textarea>
          <div class="form-actions"><button class="primary" type="submit">Cadastrar ferramenta</button></div>
        </form>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><h3>Ferramentas cadastradas</h3><p>{tools.length} registro(s)</p></div></div>
        {#each tools as tool}
          <div class="list-item"><div><strong>{tool.name}</strong><small>{tool.vendor || 'Fornecedor não informado'} · {tool.description || 'Sem descrição'}</small></div><span class="muted">Ativa</span></div>
        {/each}
      </section>
    {/if}
  </main>
</div>

{#if showReview}
  <div class="modal-backdrop">
    <section class="modal">
      <h2>{reviewDecision === 'APROVADO' ? 'Aprovar caso de uso' : 'Rejeitar caso de uso'}</h2>
      <p>Registre o responsável e a justificativa da decisão.</p>
      <form onsubmit={saveReview}>
        <label for="reviewer">Nome do revisor *</label>
        <input id="reviewer" bind:value={reviewerName} required placeholder="Nome do responsável" />
        <label for="reviewComment">Comentário / justificativa *</label>
        <textarea id="reviewComment" bind:value={reviewComment} required rows="4" placeholder="Descreva os motivos da decisão."></textarea>
        <div class="form-actions">
          <button type="button" class="secondary" onclick={() => showReview = false}>Cancelar</button>
          <button type="submit" class="primary" disabled={!reviewerName.trim() || !reviewComment.trim()}>Confirmar decisão</button>
        </div>
      </form>
    </section>
  </div>
{/if}

<style>
  :global(*){box-sizing:border-box}
  :global(body){margin:0;background:#f5f7fb;color:#182230;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px}
  :global(button),:global(input),:global(select),:global(textarea){font:inherit}
  .app-shell{min-height:100vh;display:grid;grid-template-columns:245px minmax(0,1fr)}
  .sidebar{background:#111d32;color:#d7deeb;padding:28px 18px;display:flex;flex-direction:column;min-height:100vh}
  .brand{display:flex;align-items:center;gap:12px;padding:0 10px 38px}
  .brand-icon{width:42px;height:42px;border-radius:12px;background:#4263eb;color:white;display:grid;place-items:center;font-weight:800;font-size:16px}
  .brand strong{display:block;color:white;font-size:16px;letter-spacing:.5px}
  .brand small{color:#91a0b8;font-size:11px}
  .nav-label{font-size:10px;font-weight:700;letter-spacing:1.2px;color:#75849e;padding:16px 11px 9px}
  .sidebar button{border:0;background:transparent;color:#aebbd0;text-align:left;padding:12px 13px;border-radius:8px;display:flex;gap:12px;align-items:center;cursor:pointer;margin:2px 0}
  .sidebar button span{font-size:13px}
  .sidebar button:hover,.sidebar button.active{background:#253652;color:white}
  .sidebar button.active{box-shadow:inset 3px 0 #6e8cff}
  .sidebar-bottom{margin-top:auto;padding:18px 9px 0;color:#8796ae;font-size:11px}
  .connection{color:#c7d5e9;margin-bottom:9px}.connection span{display:inline-block;width:7px;height:7px;background:#39c58a;border-radius:50%;margin-right:7px}
  .main{padding:30px 38px;max-width:1600px;width:100%;margin:0 auto}
  .topbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:26px}
  .breadcrumb{font-size:11px;color:#8994a7;margin-bottom:7px}.breadcrumb span{color:#43516a}
  h1{font-size:25px;margin:0;font-weight:700;letter-spacing:-.5px}
  .refresh,.secondary{background:white;border:1px solid #dce2ec;color:#46536a;border-radius:7px;padding:10px 14px;cursor:pointer}
  .welcome{background:linear-gradient(115deg,#172b4d,#304f87);border-radius:13px;padding:29px 34px;color:white;display:flex;justify-content:space-between;align-items:center;min-height:190px}
  .eyebrow{font-size:10px;letter-spacing:1.6px;color:#aebfe2;font-weight:700;margin-bottom:12px}
  .welcome h2{font-size:27px;line-height:1.2;margin:0 0 10px;letter-spacing:-.5px}
  .welcome p{color:#d0d9eb;margin:0;font-size:13px}
  .welcome-symbol{font-size:95px;color:#a9bdf0;opacity:.8;padding:0 25px}
  .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:20px 0}
  .stat,.panel,.mini-panel{background:white;border:1px solid #e8ecf2;border-radius:10px}
  .stat{padding:18px 20px}
  .stat-top{display:flex;justify-content:space-between;color:#68758a;font-size:12px}
  .stat-top span{font-size:17px;color:#5470b8}
  .stat strong{display:block;font-size:29px;margin:13px 0 4px;color:#1d2c45}
  .stat small,.panel-heading p,.list-item small{color:#8792a5;font-size:11px}
  .panel{padding:22px;margin-bottom:19px}
  .panel-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;gap:15px}
  .panel-heading h3{font-size:15px;margin:0 0 5px}
  .panel-heading p{margin:0}
  .text-button{border:0;background:transparent;color:#4567cb;font-size:12px;cursor:pointer;font-weight:600}
  .table-wrap{overflow-x:auto}
  table{width:100%;border-collapse:collapse;text-align:left;min-width:680px}
  th{font-size:10px;color:#8994a6;letter-spacing:.6px;font-weight:700;padding:12px 11px;border-bottom:1px solid #edf0f4}
  td{font-size:12px;color:#536075;padding:14px 11px;border-bottom:1px solid #f0f2f6;vertical-align:middle}
  td strong{display:block;color:#27354b;font-size:12px;font-weight:600}
  td small{display:block;color:#8a95a6;font-size:10px;margin-top:5px}
  .status{display:inline-block;border-radius:20px;padding:5px 9px;font-size:10px;font-weight:700;white-space:nowrap}
  .rascunho{background:#f0f2f6;color:#667085}
  .em_analise{background:#fff3dc;color:#a36c12}
  .aprovado{background:#e1f6eb;color:#188653}
  .rejeitado{background:#fde8e8;color:#bd4141}
  .quick-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:15px}
  .mini-panel{padding:17px 19px;display:flex;justify-content:space-between;align-items:center;color:#758197;font-size:12px}
  .mini-panel strong{font-size:22px;color:#273750}
  .primary{border:0;border-radius:7px;background:#4164d8;color:white;padding:11px 16px;font-size:12px;font-weight:600;cursor:pointer}
  .primary:hover{background:#3152c0}
  button:disabled{opacity:.5;cursor:not-allowed}
  .filters{display:flex;align-items:center;gap:12px;margin:0 0 18px}
  label{display:block;font-size:12px;font-weight:600;color:#48566c;margin:14px 0 7px}
  input,select,textarea{width:100%;border:1px solid #dce2eb;border-radius:7px;background:white;padding:11px 12px;color:#344258;outline:none;font-size:12px}
  input:focus,select:focus,textarea:focus{border-color:#6886e6;box-shadow:0 0 0 3px #eaf0ff}
  .filters select{width:200px}
  .form-panel{max-width:850px}
  .form-panel form{max-width:680px}
  textarea{resize:vertical}
  .form-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
  .form-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:22px}
  .small-button{border:1px solid #dbe2ef;background:white;color:#435eaf;border-radius:5px;padding:7px 9px;font-size:10px;font-weight:600;cursor:pointer}
  .small-button.approve{background:#e6f6ed;color:#188653;border-color:#d0efdd}
  .small-button.reject{background:#fff0f0;color:#b33c3c;border-color:#f5dada}
  .actions{display:flex;gap:5px}
  .muted{font-size:11px;color:#929cad}
  .empty,.loading{text-align:center;padding:38px;color:#8792a5;font-size:12px}
  .list-item{padding:14px 2px;border-top:1px solid #edf0f4;display:flex;justify-content:space-between;align-items:center}
  .list-item strong{display:block;color:#344258;font-size:12px}
  .review-row td{background:#fafbfe;padding:12px 18px}
  .review-entry{display:flex;gap:15px;align-items:center;flex-wrap:wrap;margin-top:9px;font-size:11px;color:#647187}
  .alert{padding:12px 15px;border-radius:7px;margin-bottom:15px;font-size:12px}
  .alert.error{background:#fff0f0;color:#a63838;border:1px solid #f5dada}
  .alert.success{background:#e9f8ef;color:#197b4d;border:1px solid #d0efdd}
  .modal-backdrop{position:fixed;inset:0;background:#101a2c99;display:grid;place-items:center;padding:20px;z-index:10}
  .modal{background:white;border-radius:12px;padding:27px;width:min(100%,510px);box-shadow:0 20px 70px #111d3240}
  .modal h2{font-size:19px;margin:0 0 7px}
  .modal p{font-size:12px;color:#7d899b;margin:0 0 15px}
  @media(max-width:900px){.app-shell{grid-template-columns:190px minmax(0,1fr)}.main{padding:25px 20px}.stats{grid-template-columns:repeat(2,1fr)}}
  @media(max-width:620px){.app-shell{grid-template-columns:1fr}.sidebar{min-height:auto;padding:15px}.brand{padding:0 8px 15px}.nav-label{padding-top:9px}.sidebar-bottom{display:none}.main{padding:20px 13px}.topbar{align-items:flex-start;gap:12px}.welcome{padding:23px}.welcome-symbol{display:none}.stats{gap:9px}.stat{padding:13px}.quick-stats{grid-template-columns:1fr}.form-grid{grid-template-columns:1fr}.refresh{font-size:10px;padding:8px}}
</style>


