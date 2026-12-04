import { PROTOCOL_MENU_ITEMS } from './protocol-menu';
import { EVENT_YEARS } from './event-years';
import { TREASURY_DOCUMENTS } from './treasury-documents';

export const PAGE_MENUS = {
  inicio: 'Início', lideres: 'Líderes', clubes: 'Clubes e Leões', documentos: 'Documentos',
  projetos: 'Projetos', noticias: 'Mídias', eventos: 'Eventos', conexao: 'Conexão Solidária',
  dados: 'Dados', lcif: 'LCIF', idll: 'IDLL', protocolo: 'Protocolo Leonístico',
} as const;
export type PageMenu = keyof typeof PAGE_MENUS;
export interface BuiltinParent { key: string; label: string; menu: PageMenu }
const group = (menu: PageMenu, items: [string, string][]): BuiltinParent[] => items.map(([key, label]) => ({ key, label, menu }));
export const BUILTIN_PARENTS: BuiltinParent[] = [
  ...group('documentos', [['/documentos/documentos-diversos', 'Documentos diversos']]),
  ...group('noticias', [['/noticias', 'Notícias'], ['/midias/revista-lion', 'Revista Lion'], ['/midias/publicacoes-das-assessorias', 'Publicações das Assessorias'], ['/midias/informe-marketing', 'Informes'], ['/midias/cartaz-da-paz', 'Cartaz da Paz']]),
  ...group('inicio', [['/lions-internacional', 'Sobre o Lions Internacional'], ['/sobre', 'Sobre o Distrito LC-11'], ['/historia', 'Nossa História']]),
  ...group('lideres', [['/governador', 'Governador'], ['/vice-governador-1', '1º Vice-Governador'], ['/vice-governador-2', '2º Vice-Governador'], ['/ex-governadores', 'Galeria de Ex-Governadores'], ['/secretario', 'Secretário Distrital'], ['/tesoureiro', 'Tesoureiro Distrital'], ['/gat', 'GAT'], ['/assessoria', 'Assessorias'], ['/lideres-lions-internacional', 'Líderes Lions Internacional'], ['/lideres-area-iii', 'Líderes Área III'], ['/lideres-dmlc', 'Líderes DMLC']]),
  ...group('clubes', [['/clubes/grandes-leoes', 'Grandes Leões'], ['/clubes', 'Geral'], ['/clubes/es', 'Clubes do ES'], ['/clubes/rj', 'Clubes do RJ'], ...['a','b','c','d','e','f'].map((region): [string,string] => [`/clubes/regiao/${region}`, `Região ${region.toUpperCase()}`])]),
  ...group('documentos', [['/documentos/estatuto-lions-internacional','Estatuto Lions Internacional'], ['/documentos/estatuto-dmlc','Estatuto DMLC'], ['/documentos/estatuto-distrito-lc-11','Estatuto Distrito LC-11'], ['/documentos/estatuto-padrao-clubes','Estatuto Padrão dos Clubes'], ['/documentos/regulamento-sede','Regulamento da Sede'], ...['2026-2027','2027-2028','2028-2029'].flatMap((year): [string,string][] => [[`/documentos/atos-governador/al-${year}`, `Atos do Governador · AL ${year}`], ...['1-rgd','2-rgd','3-rgd','4-rgd','convencao'].map((suffix): [string,string] => [`/documentos/rgds-convencao/al-${year}/${suffix}`, `AL ${year} · ${suffix === 'convencao' ? 'Convenção' : suffix.replace('-rgd', 'ª RGD')}`])])]),
  ...group('conexao', [['/aliancas-que-transformam','Alianças que Transformam'], ['/nossas-categorias-de-parceria','Nossas Categorias de Parceria'], ['/parceria-institucional','Parceria Institucional'], ...['diamante','ouro','prata','bronze'].map((tier): [string,string] => [`/parceiro-${tier}`, `Parceiro ${tier}`])]),
  ...group('eventos', EVENT_YEARS.map((year) => [`/eventos/ano/${year.replace('/', '-')}`, `AL ${year}`])),
  ...group('documentos', TREASURY_DOCUMENTS.map((item) => [`/documentos/${item.path}`, `Tesouraria · ${item.label}`])),
  ...group('protocolo', PROTOCOL_MENU_ITEMS.map((topic) => [`/protocolo-leonistico/${topic.slug}`, topic.label])),
];
