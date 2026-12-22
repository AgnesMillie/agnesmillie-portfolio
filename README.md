# Agnes Millie | Estufa de Ideias

Portfólio profissional de Agnes Millie, com foco em arquitetura de software e desenvolvimento Full Stack. Reúne 26 projetos, estudos de caso, trajetória e competências em português, inglês e espanhol.

**Site:** [agnesmillie.github.io/agnesmillie-portfolio](https://agnesmillie.github.io/agnesmillie-portfolio/)

![Página inicial no tema claro, com o nome Agnes Millie ao lado de formas orgânicas em verde, areia e bege](docs/images/inicio-claro.webp)

A identidade visual parte da natureza por meio de cor e forma: camadas orgânicas, curvas de nível e ondas em sálvia, musgo, areia e bege. Os gráficos são gerados por código, com semente fixa, e não dependem de bancos de imagem.

| Tema escuro | Projetos em destaque |
| --- | --- |
| ![Página inicial no tema escuro](docs/images/inicio-escuro.webp) | ![Quatro projetos em destaque em cartões verdes, areia e bege](docs/images/projetos-claro.webp) |

| Estudo de caso | Celular, tema claro | Celular, tema escuro |
| --- | --- | --- |
| ![Estudo de caso da plataforma de assinatura eletrônica no tema escuro](docs/images/estudo-de-caso-escuro.webp) | <img src="docs/images/celular-claro.webp" width="220" alt="Página inicial no celular, tema claro"> | <img src="docs/images/celular-escuro.webp" width="220" alt="Estudo de caso no celular, tema escuro"> |

## O que o site oferece

- Coleção de projetos com busca, filtro por categoria, ordenação e endereço compartilhável.
- Quatro estudos de caso com página própria em cada idioma.
- Três idiomas em rotas separadas: `/`, `/en/` e `/es/`.
- Tema claro e escuro, que segue o sistema e guarda a escolha de quem visita.
- Conteúdo completo no HTML: os 26 projetos aparecem mesmo sem JavaScript.
- Navegação por teclado, foco visível e respeito à preferência por movimento reduzido.

## Tecnologias

- **TypeScript** em todo o projeto: conteúdo, componentes, gráficos, geração das páginas e código do navegador.
- **CSS** com `light-dark()`, `color-mix()`, grid e animações guiadas pela rolagem.
- **Node.js** para gerar o site e rodar os testes, sem framework.
- **GitHub Actions e GitHub Pages** para verificação e publicação.

O site publicado não carrega nenhuma biblioteca nem recurso de terceiros. As dependências do projeto (`typescript` e `@types/node`) são usadas só no desenvolvimento.

## Como rodar

Requer Node.js 22.18 ou mais recente.

```bash
git clone https://github.com/AgnesMillie/agnesmillie-portfolio.git
cd agnesmillie-portfolio
npm ci
npm run dev
```

Abra `http://localhost:4173/agnesmillie-portfolio/`.

| Comando | Função |
| --- | --- |
| `npm run dev` | Gera o site e inicia o servidor local |
| `npm run build` | Gera o site em `dist/` |
| `npm run typecheck` | Verifica os tipos |
| `npm test` | Testa o conteúdo de `dist/` |
| `npm run check` | Executa tipos, geração e testes em sequência |

O servidor não recarrega sozinho: depois de editar, rode `npm run build` e atualize a página.

## Estrutura

```text
src/
  content/      textos nos três idiomas, projetos e perfil
  components/   páginas e blocos de HTML
  graphics/     formas orgânicas, curvas de nível, ícones e textura
  client/       código executado no navegador
  styles/       tokens de design e estilos
  lib/          escape de HTML, rotas e números pseudoaleatórios
scripts/        geração do site, servidor local e testes
public/         fonte, ícones e imagem social
docs/images/    capturas usadas neste README
```

## Como atualizar o conteúdo

| O que mudar | Onde |
| --- | --- |
| Contato, currículo, períodos de experiência e competências | `src/content/profile.ts` |
| Projetos: ano, categorias, tecnologias e ordem | `src/content/projects.ts` |
| Textos | `src/content/pt-br.ts`, `en.ts` e `es.ts` |

Uma tradução esquecida interrompe a verificação de tipos. O contato é feito pelo perfil no GitHub. Indicadores de resultado só podem ser cadastrados com a fonte da medição.

## Testes

`npm run check` confere, entre outros pontos:

- presença dos 26 projetos nos três idiomas;
- links, âncoras e arquivos internos;
- um único título principal por página e ordem correta dos demais;
- ausência de scripts e estilos embutidos, exigida pela política de segurança;
- contraste das cores nos dois temas, conforme a WCAG 2.2 AA.

## Publicação

O fluxo em `.github/workflows/site.yml` verifica cada pull request e publica o site a cada alteração na `main`. Em **Settings > Pages**, a origem precisa estar definida como **GitHub Actions**.

## Licença

Código sob a [licença MIT](LICENSE). A fonte Manrope é distribuída sob a [SIL Open Font License](public/fonts/OFL-Manrope.txt).
