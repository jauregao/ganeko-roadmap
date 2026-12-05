# Roadmap de backend com C# (.NET): do básico ao pleno+

## Leitor e ponto de chegada

- **Quem lê:** você, com conhecimento básico de programação e de C# (sintaxe, variáveis, condicionais, laços, classes simples), sem experiência de backend em produção. Não encontrei notas sobre seu nível na memória nem no vault, então assumi esse ponto de partida. Se for diferente, pule ou corte as primeiras seções.
- **Onde chega:** sustenta, projeta e opera um backend .NET em produção como pleno+: escolhe arquitetura com justificativa, escreve código testável e seguro, e consegue explicar o trade-off de cada decisão numa revisão de design.

## Como este roadmap está montado

Três partes, uma cadeia de dores que só aparece depois da anterior, e **um único sistema que cresce** do início ao fim (o "fio condutor").

| Parte | Seções | Duração (8 a 10 h/semana) | Resultado |
|---|---|---|---|
| A. Júnior | 01 a 05 | ~6 meses | Entrega uma API com banco, testes, login e Docker |
| B. Pleno | 06 a 09 | ~5 meses | Opera o sistema com assincronismo, dados em escala e observabilidade |
| C. Pleno+ | 10 a 13 | ~5 meses | Aplica padrões, desenha a arquitetura e protege o sistema |

Ciclo de cada tópico (vale para todos): **ler a fonte primária → escrever o menor código que prova o conceito → aplicar no projeto fio → anotar 3 linhas no seu vault** (o que é, quando usar, quando não usar).

Os links não foram abertos daqui. As referências abaixo são **nomes e domínios**; confira cada endereço antes de depender dele.

## Fio condutor: a "Loja"

Um sistema de pedidos de uma loja pequena (produtos, estoque, clientes, pedidos, pagamento). Troque o domínio por algo que você conhece, se preferir; o que importa é ter regra de negócio real (estoque não fica negativo, pedido tem estados, pagamento pode falhar).

```
Console de estoque (01-02) → API da Loja (03) → Testes (04) → Login + Docker (05)
  → Pedidos assíncronos (06) → Dados em escala (08) → Produção observável (09)
    → Refatoração com padrões (10-11) → Redesenho arquitetural (12) → Pentest próprio (13)
```

## A cadeia de dores

| # | Seção | A dor que só aparece depois da anterior |
|---|---|---|
| 01 | Fundamentos de C# e .NET | Leio código C# mas não sei o que o runtime faz por baixo |
| 02 | Dados e persistência | Fechei o programa e perdi tudo |
| 03 | API REST com ASP.NET Core | Outro sistema (ou front) precisa falar com o meu |
| 04 | Testes e qualidade | Mexi num ponto e quebrou outro sem eu perceber |
| 05 | Login, Docker e deploy | Funciona na minha máquina, e qualquer um acessa tudo |
| 06 | C# avançado e concorrência | A API trava com muitas requisições e o código ficou repetitivo |
| 07 | Ecossistema e ferramentas | Não sei o que o time espera que eu domine além da linguagem |
| 08 | Dados em escala | O banco virou o gargalo |
| 09 | Produção e observabilidade | Deu erro em produção e não sei por quê |
| 10 | Padrões de código | O código funciona, mas ninguém quer mexer nele |
| 11 | Padrões de projeto | Resolvo o mesmo problema de forma diferente toda vez |
| 12 | Arquitetura e design de sistemas | Um sistema só não aguenta o crescimento nem o time |
| 13 | Cibersegurança | Funciona e escala, mas alguém pode abusar |

---

# PARTE A: JÚNIOR

## 01. Fundamentos de C# e .NET (3 a 4 semanas)

**Dor:** você lê C# mas não sabe o que o runtime faz. Sem isso, erro de memória, de comparação e de nulo vira tentativa e erro.

**Tópicos**

1. **Tipos valor e referência.** `int` e `struct` são copiados, `class` é compartilhado por referência. Esse erro explica bugs de "mudei aqui e mudou ali". `record`, `struct`, `class`. Ref: Microsoft Learn, "Value types / Reference types".
2. **Null e nullable reference types.** O `NullReferenceException` é o erro mais comum do mundo C#. Ative `<Nullable>enable</Nullable>` desde o primeiro projeto e trate os avisos como erros. Ref: Microsoft Learn, "Nullable reference types".
3. **Coleções e LINQ.** `List`, `Dictionary`, `HashSet` e `IEnumerable`. LINQ é adiado: a consulta só roda quando você itera. Não chame `ToList()` por reflexo. `LINQ`. Ref: Microsoft Learn, "LINQ"; Jon Skeet, *C# in Depth*.
4. **Orientação a objetos na prática.** Encapsulamento, interface, herança e composição. Regra: prefira composição e interface, use herança só para "é um" verdadeiro. Ref: Microsoft Learn, "Object-oriented programming (C#)".
5. **Exceções.** Exceção é para o inesperado, não para fluxo normal. Capture só o que sabe tratar, use `using` para liberar recurso e nunca engula erro com `catch {}` vazio. Ref: Microsoft Learn, "Exception handling".
6. **CLR, GC e o `dotnet` CLI.** Código vira IL, o JIT compila e o GC limpa a memória. Saiba criar, rodar, testar e publicar pelo terminal antes de depender de IDE. `dotnet CLI`, `Visual Studio`, `Rider`, `VS Code`. Ref: Microsoft Learn, ".NET fundamentals".

**Projeto 1: Console de estoque da Loja.** Cadastre, liste, busque e remova produtos num app de console. Use `record`, `List`, LINQ para relatórios (produtos abaixo do estoque mínimo) e nullable ativado sem avisos. Pronto quando: roda por `dotnet run`, trata entrada inválida sem quebrar e nenhum `catch` está vazio.

## 02. Dados e persistência (4 a 5 semanas)

**Dor:** fechou o programa, perdeu tudo. E guardar em arquivo não resolve consulta, concorrência nem relacionamento.

**Tópicos**

1. **Modelagem relacional.** Tabela, chave primária, chave estrangeira, normalização. Modele antes de codar: errar a modelagem custa mais que errar o código. Ref: Microsoft Learn ou PostgreSQL Tutorial, modelagem básica.
2. **SQL de verdade.** `SELECT`, `JOIN`, `GROUP BY`, `INSERT/UPDATE/DELETE`. Escreva SQL à mão antes de usar ORM, senão você não entende o que o ORM gera. `PostgreSQL`, `SQL Server`, `SQLite`. Ref: documentação oficial do PostgreSQL, tutorial SQL.
3. **Transações e ACID.** Ou tudo acontece ou nada acontece. Baixar estoque e criar pedido sem transação deixa o banco inconsistente quando um dos dois falha. Ref: documentação do PostgreSQL, "Transactions".
4. **Entity Framework Core.** Mapeia classe para tabela. Rastreia mudanças e gera SQL. Pergunta de decisão: o que esta consulta gera? Ative o log do SQL e leia. `EF Core`, `Dapper`. Ref: Microsoft Learn, "Entity Framework Core".
5. **Migrations.** O esquema do banco versionado junto com o código. Nunca altere o banco de produção à mão; gere e revise a migration. `dotnet ef`. Ref: Microsoft Learn, "EF Core Migrations".
6. **Relacionamentos e N+1.** Carregar a lista de pedidos e, para cada um, uma consulta nova é o erro de desempenho mais comum. Resolva com `Include` ou projeção. Ref: Microsoft Learn, "Loading related data".

**Projeto 2: Estoque com banco.** Troque a lista em memória do Projeto 1 por PostgreSQL (ou SQLite) via EF Core, com migrations e transação para a baixa de estoque. Pronto quando: um pedido que falha no meio não deixa estoque pela metade, e você mostra o SQL gerado de 3 consultas.

## 03. API REST com ASP.NET Core (4 a 5 semanas)

**Dor:** o sistema só funciona no seu console. Front, app e outros serviços precisam falar com ele por rede.

**Tópicos**

1. **HTTP de verdade.** Métodos, status codes, headers, idempotência. `POST` cria, `PUT` troca, `GET` não altera nada. Erro de status code gera bug em todo cliente. Ref: MDN, "HTTP".
2. **Minimal APIs e controllers.** Duas formas de declarar endpoints no ASP.NET Core. Aprenda as duas; use a que o time usa e não misture no mesmo projeto. `ASP.NET Core`. Ref: Microsoft Learn, "ASP.NET Core".
3. **Injeção de dependência.** O framework entrega as dependências prontas. Entenda os ciclos de vida (`Singleton`, `Scoped`, `Transient`): injetar `Scoped` dentro de `Singleton` é o bug clássico. Ref: Microsoft Learn, "Dependency injection in ASP.NET Core".
4. **DTOs e validação.** Nunca exponha a entidade do banco na API. Valide a entrada na borda e devolva `400` com o motivo. `FluentValidation`, `DataAnnotations`. Ref: Microsoft Learn, "Model validation".
5. **Tratamento de erros e ProblemDetails.** Um formato de erro padrão (RFC 7807) para toda a API, sem stack trace vazando para o cliente. Ref: Microsoft Learn, "Handle errors in ASP.NET Core APIs".
6. **Documentação e versionamento.** OpenAPI descreve a API para quem consome. Versione desde o início: mudar o contrato sem versão quebra clientes. `Swagger`, `Scalar`, `Asp.Versioning`. Ref: Microsoft Learn, "OpenAPI support".

**Projeto 3: API da Loja.** Exponha produtos, clientes e pedidos por REST, sobre o banco do Projeto 2. Use DTOs, validação, ProblemDetails e OpenAPI. Pronto quando: um colega (ou você, com `curl`) cria um pedido pela documentação, e entrada inválida nunca retorna `500`.

## 04. Testes e qualidade (3 semanas)

**Dor:** você mexe num ponto e quebra outro sem perceber. Sem teste, todo ajuste vira medo.

**Tópicos**

1. **Teste de unidade.** Verifica uma regra isolada, rápido e sem rede nem banco. Teste a regra de negócio (estoque não negativo), não o getter. `xUnit`, `NUnit`. Ref: Microsoft Learn, "Unit testing C#".
2. **Mocks e substitutos.** Troque a dependência real por uma falsa para isolar. Não faça mock de tudo: se o teste só confere chamadas, ele quebra a cada refatoração. `NSubstitute`, `Moq`. Ref: documentação do NSubstitute.
3. **Teste de integração.** Sobe a API de verdade contra um banco real. Pega o que unidade não pega: mapeamento, SQL e configuração. `WebApplicationFactory`, `Testcontainers`. Ref: Microsoft Learn, "Integration tests in ASP.NET Core".
4. **Pirâmide e o que testar.** Muitos testes de unidade, alguns de integração, poucos ponta a ponta. Cobertura alta não prova qualidade; teste comportamento. Ref: Khorikov, *Unit Testing Principles, Practices, and Patterns*.
5. **Git e revisão de código.** Commits pequenos, branches curtos, PR com descrição. Revisar código dos outros ensina mais que escrever o seu. `Git`, `GitHub`. Ref: Pro Git (livro gratuito).

**Projeto 4: Rede de segurança da Loja.** Cubra as regras do pedido (estoque, total, estado) com testes de unidade e 5 testes de integração contra um PostgreSQL em container. Pronto quando: você quebra uma regra de propósito e um teste falha em menos de 30 segundos.

## 05. Login, Docker e deploy (3 a 4 semanas)

**Dor:** funciona na sua máquina e qualquer pessoa acessa tudo. Falta identidade e falta um jeito repetível de rodar.

**Tópicos**

1. **Autenticação vs autorização.** Autenticação é "quem é você", autorização é "o que pode fazer". Confundir os dois gera falha de acesso. Ref: Microsoft Learn, "Security in ASP.NET Core".
2. **JWT e ASP.NET Identity.** Token assinado que o cliente envia a cada requisição. Não guarde dado sensível dentro do token (é legível) e dê validade curta. `ASP.NET Core Identity`, `JWT`. Ref: Microsoft Learn, "Authentication in ASP.NET Core".
3. **Papéis e políticas.** `[Authorize(Roles=...)]` e policies. Cliente vê só os próprios pedidos; admin vê todos. Sempre cheque dono do recurso no servidor. Ref: Microsoft Learn, "Policy-based authorization".
4. **Configuração e segredos.** `appsettings`, variáveis de ambiente e user secrets. Segredo nunca entra no Git. `Options pattern`, `User Secrets`. Ref: Microsoft Learn, "Configuration in .NET".
5. **Docker.** Empacota a API e suas dependências numa imagem. Use build em múltiplos estágios e rode como usuário não root. `Docker`, `Docker Compose`. Ref: documentação do Docker; Microsoft Learn, "Containerize a .NET app".
6. **Deploy simples.** Publicar numa nuvem ou VPS com banco gerenciado. O objetivo é repetir o deploy sem passo manual escondido. `Azure App Service`, `Fly.io`, `Railway`, `AWS`. Ref: documentação do provedor escolhido.

**Projeto 5: Loja no ar.** Adicione cadastro e login, papéis (cliente e admin), `docker-compose` com API e banco, e publique. Pronto quando: um amigo cria conta e faz um pedido pela URL pública, e o cliente A não consegue ler o pedido do cliente B.

**Checkpoint Parte A:** você tem uma API publicada, testada e protegida por login. Isso é o nível júnior completo.

---

# PARTE B: PLENO

## 06. C# avançado e concorrência (4 a 5 semanas)

**Dor:** a API trava com muitas requisições e o código acumula repetição. Falta entender como o C# lida com espera e tempo.

**Tópicos**

1. **async/await de verdade.** Libera a thread enquanto espera I/O (banco, rede). Não use `.Result` nem `.Wait()` (deadlock) e não use `async void`. Ref: Microsoft Learn, "Asynchronous programming"; Stephen Cleary, *Concurrency in C# Cookbook*.
2. **Task, CancellationToken e paralelismo.** Cancele trabalho quando o cliente desiste. `Task.WhenAll` para trabalho independente; `Parallel` só para CPU. Passe `CancellationToken` por toda a cadeia. Ref: Microsoft Learn, "Task-based async pattern".
3. **Memória, alocação e Span.** O GC é rápido, mas alocação em laço quente custa. Meça antes de otimizar; `Span<T>` e `ArrayPool` só entram quando o profiler pedir. `BenchmarkDotNet`. Ref: Microsoft Learn, "Memory and spans".
4. **Generics, delegates e eventos.** Reaproveitam código sem perder tipo. `Func`, `Action`, constraints. Generics demais deixam o código ilegível. Ref: Microsoft Learn, "Generics".
5. **Recursos modernos do C#.** Pattern matching, `record`, `init`, `required`, expressões de coleção. Usam menos código para o mesmo resultado, mas só vale se o time acompanha. Ref: Microsoft Learn, "What's new in C#".
6. **Concorrência e estado compartilhado.** Duas requisições alterando o mesmo estoque. `lock`, `SemaphoreSlim`, `Interlocked` e, no banco, concorrência otimista. Estado em memória não escala para mais de uma instância. Ref: Microsoft Learn, "Managed threading".

**Projeto 6: Pedidos assíncronos.** Reescreva o fluxo do pedido sem bloqueio, com `CancellationToken` ponta a ponta, e prove que duas compras simultâneas do último item não vendem duas vezes. Pronto quando: um teste de concorrência com 50 requisições simultâneas termina com estoque correto.

## 07. Ecossistema e ferramentas (3 a 4 semanas)

**Dor:** você domina a linguagem, mas não sabe o que o mercado .NET espera: como o projeto é montado, quais bibliotecas e quais regras o time segue.

**Tópicos**

1. **Solution, projetos e MSBuild.** `.sln`, `.csproj`, referências, `Directory.Build.props`. Entender o build evita o "não sei por que não compila no CI". `MSBuild`, `Central Package Management`. Ref: Microsoft Learn, "MSBuild".
2. **NuGet e dependências.** Gerenciador de pacotes. Fixe versões, audite vulnerabilidades (`dotnet list package --vulnerable`) e desconfie de pacote pouco mantido. `NuGet`. Ref: Microsoft Learn, "NuGet".
3. **Versões e suporte do .NET.** LTS e STS, ciclo de suporte, migração entre versões. Em produção, use LTS e planeje a atualização antes do fim do suporte. Ref: dotnet.microsoft.com, "Support policy".
4. **Analisadores e padronização.** `.editorconfig`, Roslyn analyzers, `dotnet format`. A regra vive na ferramenta e não na memória do time. `StyleCop`, `SonarAnalyzer`. Ref: Microsoft Learn, "Code analysis".
5. **Bibliotecas do dia a dia.** Serilog, FluentValidation, Polly (resiliência), AutoMapper ou mapeamento manual, MediatR. Conheça o que existe e o motivo de cada um; **não** adicione biblioteca por hábito. Ref: documentação de cada projeto.
6. **Alternativas e vizinhança.** Dapper vs EF Core, minimal API vs controllers, gRPC vs REST, Blazor, Worker Services. Saber a alternativa é o que permite justificar a escolha. Ref: Microsoft Learn, "ASP.NET Core gRPC".

**Atividade (sem projeto novo):** pegue a Loja e deixe-a com `Directory.Build.props`, analisadores ativos, pacotes auditados e um `README` que explica como rodar tudo em 5 minutos.

## 08. Dados em escala (4 a 5 semanas)

**Dor:** o banco virou o gargalo. A lista de pedidos demora e o relatório trava a operação.

**Tópicos**

1. **Índices e plano de execução.** Índice acelera leitura e custa escrita. Use `EXPLAIN ANALYZE` para ver o que a consulta faz; não crie índice por palpite. Ref: documentação do PostgreSQL, "Using EXPLAIN"; Markus Winand, *Use The Index, Luke*.
2. **Níveis de isolamento.** Leitura suja, não repetível, fantasma. O isolamento padrão nem sempre protege seu caso; saiba quando subir de nível. Ref: documentação do PostgreSQL, "Transaction Isolation".
3. **Concorrência otimista.** Uma coluna de versão (`rowversion`) detecta que outro alterou o registro antes de você. Evita bloqueio longo e perda de atualização. `EF Core concurrency tokens`. Ref: Microsoft Learn, "Handling concurrency conflicts".
4. **Cache.** Guarda resultado caro por um tempo. O difícil é a invalidação: defina a validade e quem expira o dado. `IMemoryCache`, `Redis`, `HybridCache`. Ref: Microsoft Learn, "Caching in ASP.NET Core".
5. **Paginação e consultas pesadas.** `OFFSET` fica lento em tabelas grandes; use paginação por cursor (keyset). Para relatório, projete só as colunas necessárias. `Dapper`, `AsNoTracking`. Ref: Microsoft Learn, "EF Core pagination".
6. **Réplicas, particionamento e NoSQL.** Réplica de leitura, partição por tempo ou cliente, e quando um documento (`MongoDB`) ou chave-valor serve melhor. Comece com um banco relacional bem indexado; só divida quando medir o limite. Ref: Kleppmann, *Designing Data-Intensive Applications*.

**Projeto 7: Loja sob carga.** Gere 1 milhão de pedidos de teste, meça os 3 endpoints mais lentos, corrija com índice, paginação por cursor e cache, e compare antes e depois. Pronto quando: o endpoint mais lento cai pelo menos 5 vezes de latência e você mostra o plano de execução antes e depois.

## 09. Produção e observabilidade (4 a 5 semanas)

**Dor:** deu erro em produção e você não sabe onde. Com usuários reais aparecem falhas em dependências, picos e erros sem explicação.

**Tópicos**

1. **Logs estruturados.** Log em JSON com campos (id do pedido, id do usuário), não texto solto. Não registre senha, token ou dado pessoal. `Serilog`, `Seq`, `ELK`. Ref: documentação do Serilog.
2. **Métricas e tracing.** Métricas mostram que algo está errado, o trace mostra onde. Meça taxa de erro, latência p95 e saturação. `OpenTelemetry`, `Prometheus`, `Grafana`, `Jaeger`. Ref: documentação do OpenTelemetry .NET.
3. **Health checks e readiness.** O orquestrador precisa saber se a instância está viva e pronta. Pronta inclui banco e dependências críticas. `Microsoft.Extensions.Diagnostics.HealthChecks`. Ref: Microsoft Learn, "Health checks".
4. **Resiliência.** Timeout, retry com backoff, circuit breaker. Retry sem limite derruba o serviço que já estava mal. Só reexecute operações idempotentes. `Polly`, `Microsoft.Extensions.Http.Resilience`. Ref: documentação do Polly.
5. **Mensageria e processamento em segundo plano.** Tarefa lenta (e-mail, nota fiscal) sai da requisição e vai para uma fila. Entrega "ao menos uma vez" exige consumidor idempotente. `RabbitMQ`, `Azure Service Bus`, `MassTransit`, `BackgroundService`. Ref: documentação do RabbitMQ; documentação do MassTransit.
6. **CI/CD.** Cada push compila, testa e gera imagem; deploy automático para homologação. Pipeline quebrado bloqueia o merge. `GitHub Actions`, `Azure DevOps`. Ref: documentação do GitHub Actions.

**Projeto 8: Loja operável.** Adicione logs estruturados, traces e um painel com taxa de erro e p95, uma fila para o envio de e-mail do pedido, retry com circuit breaker no pagamento e um pipeline de CI/CD. Pronto quando: você derruba o serviço de pagamento de propósito, a loja continua aceitando pedidos pendentes, e o painel mostra o erro em menos de 1 minuto.

**Checkpoint Parte B:** o sistema é assíncrono, rápido, observável e implantado por pipeline. Esse é o nível pleno.

---

# PARTE C: PLENO+

## 10. Padrões de código (3 a 4 semanas)

**Dor:** o código funciona, mas ninguém quer mexer nele. Mudança pequena exige entender o arquivo inteiro.

**Tópicos**

1. **Clean Code.** Nome que revela intenção, função pequena, um nível de abstração por função. Comentário que explica o "porquê", não o "o quê". Ref: Robert Martin, *Clean Code*.
2. **SOLID.** Cinco princípios sobre dependência e responsabilidade. Aplique quando houver dor concreta: seguir SOLID sem motivo gera camadas inúteis. Ref: Robert Martin, *Clean Architecture*, parte de princípios.
3. **Code smells e refatoração.** Método longo, classe Deus, `if` em cascata. Refatore em passos pequenos, **com testes passando** entre cada passo. Ref: Martin Fowler, *Refactoring*; Refactoring.Guru, "Code smells".
4. **Tratamento de erros explícito.** Exceção para o inesperado, `Result` para falha de negócio esperada (estoque insuficiente). Fica claro no tipo do retorno quando algo pode falhar. `ErrorOr`, `FluentResults`. Ref: Microsoft Learn, "Exceptions and performance".
5. **Imutabilidade e domínio rico.** Objeto que não muda depois de criado evita bugs de estado. Coloque a regra dentro da entidade (`pedido.Cancelar()`) e não num serviço que mexe em propriedades. Ref: Eric Evans, *Domain-Driven Design*, "Entities and Value Objects".
6. **Revisão e dívida técnica.** Revisão de código com critérios claros, e uma lista visível de dívidas com custo e prioridade. Dívida sem registro vira surpresa. Ref: Google, "Engineering Practices: Code Review".

**Projeto 9: Refatoração da Loja.** Escolha as 3 piores classes da Loja, liste os smells, refatore em passos pequenos com os testes do Projeto 4 e meça a diferença (tamanho, complexidade ciclomática). Pronto quando: nenhum método passa de 25 linhas nas classes escolhidas e todos os testes continuam passando.

## 11. Padrões de projeto (4 semanas)

**Dor:** você resolve o mesmo problema de formas diferentes a cada vez, e o time não tem vocabulário comum para discutir.

**Tópicos**

1. **Criacionais.** Factory, Builder, Singleton (via DI, não classe estática). Use fábrica quando a construção tem regra; construtor simples basta nos outros casos. Ref: Refactoring.Guru, "Creational patterns".
2. **Estruturais.** Adapter, Decorator, Facade. Adapter isola API externa (gateway de pagamento); Decorator acrescenta cache ou log sem tocar a classe original. Ref: Refactoring.Guru, "Structural patterns".
3. **Comportamentais.** Strategy, Observer, Chain of Responsibility, State. Strategy troca regra de frete sem `if` gigante; State organiza o ciclo de vida do pedido. Ref: Refactoring.Guru, "Behavioral patterns".
4. **Repository e Unit of Work.** O `DbContext` do EF Core já é um Unit of Work. Repositório genérico por cima de EF costuma ser camada inútil; use quando precisar isolar consulta complexa. Ref: Microsoft Learn, "Infrastructure persistence layer design".
5. **CQRS e Mediator.** Separa comandos (alteram) de consultas (leem). Dá clareza em sistema com muitas regras, mas é custo demais num CRUD simples. `MediatR`, `Wolverine`, `Mediator`. Ref: Microsoft Learn, "CQRS pattern".
6. **Padrões de integração.** Outbox, Saga, Idempotency Key, Anti-corruption layer. Resolvem "gravei no banco, mas o evento não foi publicado" e "o pagamento passou, o estoque não". Ref: microservices.io, "Patterns"; Hohpe e Woolf, *Enterprise Integration Patterns*.

**Projeto 10: Padrões na Loja.** Troque o cálculo de frete por Strategy, o ciclo do pedido por State, o gateway de pagamento por Adapter e publique o evento "pedido criado" com Outbox. Pronto quando: acrescentar um novo método de frete não altera nenhuma classe existente, e uma falha ao publicar evento nunca perde o evento.

## 12. Arquitetura e design de sistemas (5 a 6 semanas)

**Dor:** um sistema só não aguenta o crescimento, o time e a mudança. Você precisa decidir onde cortar e justificar o custo.

**Tópicos**

1. **Arquitetura em camadas, Clean e Hexagonal.** Dependências apontam para o domínio, não para o banco. Ganha testabilidade e troca de infraestrutura, ao custo de mais projetos e mapeamentos. Ref: Robert Martin, *Clean Architecture*; Alistair Cockburn, "Hexagonal architecture".
2. **DDD estratégico e tático.** Contexto delimitado, linguagem ubíqua, agregados. Use DDD onde a regra de negócio é complexa; num CRUD ele é exagero. Ref: Evans, *Domain-Driven Design*; Vernon, *Implementing Domain-Driven Design*.
3. **Monolito modular vs microsserviços.** Comece pelo monolito modular. Microsserviço troca complexidade de código por complexidade operacional (rede, deploy, consistência) e só compensa com time e escala que o justifiquem. Ref: Sam Newman, *Building Microservices*; Martin Fowler, "MonolithFirst".
4. **Consistência e sistemas distribuídos.** CAP, consistência eventual, transações distribuídas. Em vez de 2PC, use Saga e compensação. Pergunte sempre: o que acontece se esta chamada falhar pela metade? Ref: Kleppmann, *Designing Data-Intensive Applications*.
5. **Escalabilidade e capacidade.** Escala vertical e horizontal, balanceador, sem estado na instância, filas para suavizar pico. Estime requisições por segundo e volume de dados antes de desenhar. `Kubernetes`, `Azure Container Apps`, `AWS ECS`. Ref: Alex Xu, *System Design Interview*; Kubernetes Docs.
6. **Comunicação entre serviços.** REST, gRPC, eventos, GraphQL. Síncrono acopla disponibilidade; assíncrono acopla contrato. Escolha por quem precisa da resposta e quando. `gRPC`, `Kafka`, `RabbitMQ`, `YARP`. Ref: Microsoft Learn, ".NET Microservices: Architecture e-book".
7. **ADR e design review.** Registre cada decisão com contexto, alternativas e consequências (Architecture Decision Record). Uma decisão sem registro vira dúvida em seis meses. Ref: adr.github.io; Google, "Design Docs".

**Projeto 11: Redesenho da Loja.** Escreva um design doc para 100 vezes a carga atual, separe o sistema em módulos (Catálogo, Pedidos, Pagamento, Estoque) dentro de um monolito modular, extraia **um** módulo para serviço próprio e escreva 3 ADRs. Pronto quando: o módulo extraído roda e implanta sozinho, a comunicação assíncrona sobrevive à queda dele, e outra pessoa entende suas decisões só lendo os ADRs.

## 13. Cibersegurança (5 semanas)

**Dor:** o sistema funciona e escala, mas alguém pode abusar dele. Cada endpoint e cada dependência é superfície de ataque.

**Tópicos**

1. **OWASP Top 10 e API Security Top 10.** As falhas mais comuns: controle de acesso quebrado, injeção, configuração insegura. Use como checklist de revisão de cada endpoint. Ref: owasp.org, "Top 10" e "API Security Top 10".
2. **Injeção e validação de entrada.** SQL injection, injeção de comando, XSS, SSRF. Use consulta parametrizada (o EF Core faz, mas `FromSqlRaw` com concatenação não). Valide na borda e codifique na saída. Ref: OWASP Cheat Sheet Series, "SQL Injection Prevention".
3. **Controle de acesso (IDOR e BOLA).** O usuário troca o `id` na URL e vê o pedido de outro. Cheque a posse do recurso em **toda** operação, no servidor. Esta é a falha de API mais frequente. Ref: OWASP API Security, "BOLA".
4. **Criptografia e senhas.** Hash lento com sal para senha (`Argon2`, `bcrypt`, `PBKDF2` do Identity), AES-GCM para dado em repouso, TLS em trânsito. Nunca invente criptografia própria. `DataProtection API`, `Azure Key Vault`. Ref: OWASP Cheat Sheet, "Password Storage"; Microsoft Learn, "Data Protection".
5. **OAuth2, OpenID Connect e tokens.** Delegar o login a um provedor (`Keycloak`, `Entra ID`, `Auth0`). Fluxo correto para cada cliente (Authorization Code com PKCE); não use o fluxo implícito. Refresh token com rotação. Ref: oauth.net; Microsoft Learn, "OpenID Connect".
6. **Segredos, dependências e cadeia de suprimentos.** Segredo em cofre, não em repositório; audite pacotes (`dotnet list package --vulnerable`, `Dependabot`); assine e escaneie imagens. Um pacote comprometido executa no seu servidor. `Trivy`, `GitHub secret scanning`. Ref: OWASP, "Software Supply Chain Security".
7. **Hardening e proteção de API.** Rate limiting, CORS restritivo, cabeçalhos de segurança (HSTS, CSP), limites de tamanho de corpo, logs de auditoria sem dado sensível. `Microsoft.AspNetCore.RateLimiting`. Ref: Microsoft Learn, "Rate limiting middleware".
8. **Modelagem de ameaças.** Antes de codar, desenhe o fluxo, marque fronteiras de confiança e pergunte "como eu atacaria isto?". STRIDE dá um roteiro. Barato no design, caro depois. `OWASP Threat Dragon`. Ref: Adam Shostack, *Threat Modeling*; OWASP, "Threat Modeling Cheat Sheet".

**Projeto 12: Atacar a própria Loja.** Faça uma modelagem de ameaças (STRIDE) da Loja, depois ataque a versão de teste com `OWASP ZAP` e à mão (IDOR, injeção, brute force de login, token expirado). Corrija cada achado e adicione teste de regressão. Pronto quando: existe um relatório com ao menos 10 achados classificados por severidade, todos os altos corrigidos e cobertos por teste, e `ZAP` roda no CI.

**Checkpoint Parte C:** você justifica uma arquitetura, aplica padrões com critério, opera o sistema e sabe atacá-lo. Esse é o pleno+.

---

## Ritmo semanal realista (8 a 10 horas)

| Bloco | Tempo | O que fazer |
|---|---|---|
| Estudo guiado | 3 h | Documentação oficial e o livro da seção |
| Código do tópico | 2 h | Menor exemplo que prova o conceito |
| Projeto fio | 3 a 4 h | Aplicar na Loja, com commit pequeno e descrição |
| Anotação | 30 min | 3 linhas no vault: o que é, quando usar, quando não usar |

Se a semana apertar, corte o estudo guiado antes do projeto. **Código no projeto não se corta**: é onde o conteúdo vira habilidade.

## Checkpoints

| Marco | Evidência |
|---|---|
| Fim da seção 03 | API REST pública com banco e documentação |
| Fim da seção 05 | Loja no ar, com login, testes e Docker (júnior) |
| Fim da seção 09 | Loja observável, assíncrona e com pipeline (pleno) |
| Fim da seção 13 | Loja com design doc, ADRs, padrões aplicados e relatório de segurança (pleno+) |

## Livros e fontes principais (conferir edições e links)

- **C# e .NET:** Microsoft Learn (trilhas de C# e ASP.NET Core), Jon Skeet *C# in Depth*, Stephen Cleary *Concurrency in C# Cookbook*.
- **Testes:** Vladimir Khorikov *Unit Testing Principles, Practices, and Patterns*.
- **Código e padrões:** Robert Martin *Clean Code* e *Clean Architecture*, Martin Fowler *Refactoring*, Refactoring.Guru, Gamma et al. *Design Patterns*.
- **Arquitetura:** Eric Evans *Domain-Driven Design*, Sam Newman *Building Microservices*, Martin Kleppmann *Designing Data-Intensive Applications*, Alex Xu *System Design Interview*.
- **Segurança:** OWASP (Top 10, API Security, Cheat Sheet Series), Adam Shostack *Threat Modeling*.
- **Dados:** Markus Winand *Use The Index, Luke*, documentação do PostgreSQL.

## Notas sobre a montagem

- Os tópicos de 07 (Ecossistema) ficam depois do pleno inicial de propósito: antes disso a pessoa não tem contexto para valorizar MSBuild, analisadores e escolha de biblioteca.
- A seção 12 tem 7 tópicos e a 13 tem 8, acima das 4 a 8 do guia, porque o seu pedido fecha nesses dois temas. Se quiser enxugar, corte "Comunicação entre serviços" (12) e "Modelagem de ameaças" (13) para uma segunda volta.
- Cada seção tem uma dor que só aparece depois da anterior, mas as referências ainda não foram abertas: são nomes e domínios, não links profundos.
