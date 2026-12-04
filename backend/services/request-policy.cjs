const { ApiError } = require('../errors.cjs');
const v = require('../validation.cjs');

function validateSemantics(route, data) {
  if (data.inicio && data.fim) v.period(data, route.rpc === 'ep_listar_escalas' ? 93 : 366);
  if (route.action === 'pesquisa') {
    const comment = data.comentario?.trim();
    if (Boolean(data.tipo) !== Boolean(comment))
      throw new ApiError(400, 'MANIFESTATION_INVALID', 'Informe tipo e comentário juntos.');
    const digits = data.telefone?.replace(/\D/g, '');
    if (data.telefone && (!/^[1-9][0-9]{9,10}$/.test(digits) || data.consentimento !== true)) {
      throw new ApiError(
        400,
        'CONSENT_REQUIRED',
        'Informe telefone com DDD e consentimento explícito para retorno.',
      );
    }
    if (data.consentimento === true && !digits)
      throw new ApiError(400, 'PHONE_REQUIRED', 'Consentimento de retorno exige telefone.');
  }
  if (route.rpc === 'ep_publicar_questionario') {
    if (data.limite_ouvidoria >= (data.metrica === 'rostos_5' ? 5 : 10))
      throw new ApiError(400, 'INVALID_THRESHOLD', 'Limiar de Ouvidoria fora da escala.');
    const keys = (data.etapas || []).map((e) => e.chave);
    if (keys.includes('geral') || new Set(keys).size !== keys.length)
      throw new ApiError(
        400,
        'DUPLICATE_STAGE',
        'Use chaves únicas nas etapas, reservando geral para a pergunta obrigatória.',
      );
  }
  if (
    route.rpc === 'ep_definir_perfil' &&
    ((data.papel === 'admin_setor' && !data.setor) || (data.papel !== 'admin_setor' && data.setor))
  ) {
    throw new ApiError(
      400,
      'INVALID_ROLE_SECTOR',
      'Somente o administrador de setor deve ter um setor atribuído.',
    );
  }
  if (
    route.rpc === 'ep_decidir_solicitacao' &&
    (data.decisao === 'aprovar'
      ? !data.papel ||
        data.motivo !== undefined ||
        (data.papel === 'admin_setor' ? !data.setor : !!data.setor)
      : data.papel !== undefined ||
        data.setor !== undefined ||
        !data.motivo?.trim() ||
        data.motivo.trim().length < 3)
  ) {
    throw new ApiError(
      400,
      'INVALID_APPROVAL',
      'Escolha o perfil e o setor na aprovação, ou informe somente o motivo da rejeição.',
    );
  }
}

module.exports = { validateSemantics };
