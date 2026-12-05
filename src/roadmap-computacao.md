# Roadmap de computação: estruturas, algoritmos, padrões e design (para dirigir a IA)

## Leitor e ponto de chegada

- **Quem lê:** você, que já programa (C# como língua base) e usa IA para escrever código, mas quer saber **o que pedir, por que e como conferir**. Assumi esse ponto de partida; se já domina arrays e recursão, pule a seção 01.
- **Onde chega:** olha um problema e diz qual estrutura e qual algoritmo se encaixam, estima o custo (Big-O), reconhece o padrão de código ou de projeto certo para o contexto, e consegue escrever um prompt técnico o bastante para a IA acertar na primeira ou revisar a saída dela e achar o erro.

## Como este roadmap está montado

Três partes, uma cadeia de dores, e **um único sistema que cresce** (o "fio condutor"). A diferença para um curso de algoritmos comum: o objetivo não é decorar código, é **reconhecer o problema e saber justificar a escolha**.

| Parte | Seções | Duração (6 a 8 h/semana) | Resultado |
|---|---|---|---|
| A. Base | 01 a 05 | ~4 meses | Escolhe estrutura de dados e estima custo |
| B. Algoritmos | 06 a 09 | ~4 meses | Reconhece o padrão do problema e resolve médios no LeetCode |
| C. Qualidade e design | 10 a 13 | ~4 meses | Escreve e revisa código limpo, aplica padrões e dirige a IA |

**Ciclo de cada tópico (o que vale para todos):**

1. **Ler** a explicação em fonte primária.
2. **Escrever à mão uma vez**, sem IA, o menor exemplo que prova o conceito. É aqui que o entendimento nasce.
3. **Resolver 2 a 4 exercícios** (LeetCode ou HackerRank). Regra: 25 minutos tentando antes de olhar a solução; se olhar, reescreva no dia seguinte sem ver.
4. **Pedir à IA** a mesma coisa, comparar com o seu e anotar o que ela errou ou ignorou.
5. **Anotar 3 linhas** no vault: o que é, quando usar, quando NÃO usar. Essa nota é o "mapa" que você usará para guiar o modelo.

**Regra de ouro da IA:** escreva à mão o que você ainda não sabe explicar; delegue o que você consegue revisar. Se você não sabe dizer por que a solução da IA está certa, você não está dirigindo, está torcendo.

Os links não foram abertos daqui. As referências são **nomes e fontes**; confira cada endereço antes de depender dele.

## Fio condutor: o "MiniRedis"

Um servidor de chave-valor em memória, em C#, que cresce a cada seção. Ele é o motivo para cada estrutura existir: você não estuda hash map "porque cai em entrevista", estuda porque o `GET` precisa ser O(1).

```
Arrays e listas na mão (01-02) → Hash map próprio (03) → Heap para expiração TTL (03)
  → Lista dupla + hash = cache LRU (03) → Trie para busca por prefixo de chaves (04)
    → Grafo de dependência entre comandos (04) → Ordenação e busca nos relatórios (05)
      → Parser de comandos (06) → Estratégias de despejo (07) → Log de persistência (08)
        → Refatoração, testes e padrões (09-11) → Concorrência e design do sistema (12)
```

## A cadeia de dores

| # | Seção | A dor que só aparece depois da anterior |
|---|---|---|
| 01 | Como o computador executa | Meu código roda, mas não sei por que uma versão é lenta e outra rápida |
| 02 | Estruturas lineares | Preciso guardar uma coleção e não sei qual escolher |
| 03 | Hash, heap e cache | Procurar na lista é lento demais e o cache não pode crescer sem limite |
| 04 | Árvores e grafos | Meus dados têm hierarquia e relações, não só sequência |
| 05 | Ordenação e busca | Preciso achar e ordenar rápido em milhões de itens |
| 06 | Padrões de problema | Cada exercício parece novo e eu não reconheço o formato |
| 07 | Recursão, backtracking e DP | Resolvo na força bruta e estoura o tempo |
| 08 | Sistemas, redes e concorrência | Funciona num fio só e quebra com duas requisições |
| 09 | Código limpo e refatoração | Funciona, mas ninguém quer mexer |
| 10 | Princípios de design | Cada mudança quebra três coisas |
| 11 | Padrões de projeto | Resolvo o mesmo problema de um jeito novo toda vez |
| 12 | Design de sistemas | Um processo só não aguenta o volume |
| 13 | Dirigindo a IA | A IA gera código que parece certo e está errado ou ruim |

---

# PARTE A: BASE

## 01. Como o computador executa (2 a 3 semanas)

**Dor:** você escreve código sem saber o custo dele. Sem isso, Big-O vira decoreba e "otimizar" vira palpite.

**Tópicos**

1. **Memória: pilha e heap.** Valor local vive na pilha e some ao sair do método; objeto vive no heap e é coletado pelo GC. Explica cópia versus referência e vazamento. Ref: CS50 (memória); Microsoft Learn, "Garbage collection". Treino: HackerRank "Arrays: Left Rotation".
2. **Big-O e custo real.** Mede como o tempo cresce com `n`, não o tempo em segundos. Regra: O(1), O(log n), O(n), O(n log n) são aceitáveis; O(n²) em lista grande, não. Ignore constante só depois de medir. Ref: *Grokking Algorithms* (cap. 1); NeetCode, "Big-O". Treino: LC 217 Contains Duplicate (compare força bruta e hash).
3. **Bits e representação.** Inteiro tem limite e estoura; ponto flutuante não é exato (`0.1 + 0.2`). Dinheiro não usa `double`. Ref: Microsoft Learn, "Integral numeric types"; *Computer Systems: A Programmer's Perspective* (cap. 2). Treino: LC 136 Single Number, LC 191 Number of 1 Bits, LC 268 Missing Number.
4. **Como o código vira execução.** Código vira IL, o JIT compila e a CPU executa. Cache de CPU favorece dados contíguos (array bate lista ligada na prática). Ref: Microsoft Learn, ".NET fundamentals"; Nand2Tetris (parte 1).
5. **Medir em vez de achar.** Benchmark vem antes de otimizar, e perfil vem antes de benchmark. Não reescreva por intuição. `BenchmarkDotNet`, `dotnet-trace`. Ref: documentação do BenchmarkDotNet.

**Projeto 1: Cronômetro de custo.** Escreva três versões de "achar duplicados" (duas repetições aninhadas, ordenar e comparar vizinhos, `HashSet`) e meça com BenchmarkDotNet para `n` = 1k, 100k e 1M. Pronto quando: você tem uma tabela com os tempos e consegue explicar cada curva com Big-O e uso de memória.

## 02. Estruturas lineares (3 semanas)

**Dor:** você guarda tudo em `List` por hábito. Sem entender array, lista ligada, pilha e fila, não sabe quando cada uma é a ferramenta certa.

**Tópicos**

1. **Array e lista dinâmica.** Acesso por índice é O(1), inserir no meio é O(n). A lista dinâmica dobra a capacidade quando enche. Implemente a sua uma vez. `T[]`, `List<T>`. Ref: *Grokking Algorithms* (cap. 2); Microsoft Learn, `List<T>`. Treino: LC 1 Two Sum, LC 238 Product of Array Except Self, LC 189 Rotate Array.
2. **Lista ligada.** Inserção e remoção O(1) quando você já tem o nó, mas acesso por índice é O(n). Decore o truque de dois ponteiros (lento e rápido). `LinkedList<T>`. Ref: *Cracking the Coding Interview* (cap. 2). Treino: LC 206 Reverse Linked List, LC 141 Linked List Cycle, LC 21 Merge Two Sorted Lists, LC 19 Remove Nth Node.
3. **Pilha (stack).** Último a entrar, primeiro a sair. Aparece em desfazer, em parênteses balanceados e na própria chamada de função. `Stack<T>`. Ref: NeetCode, "Stack". Treino: LC 20 Valid Parentheses, LC 155 Min Stack, LC 739 Daily Temperatures; HackerRank "Balanced Brackets".
4. **Fila (queue) e deque.** Primeiro a entrar, primeiro a sair. Base da busca em largura e de qualquer processamento em ordem de chegada. `Queue<T>`, `LinkedList<T>` como deque. Treino: LC 232 Implement Queue using Stacks, LC 933 Number of Recent Calls; HackerRank "Queues: A Tale of Two Stacks".
5. **Strings.** Imutáveis em C#: concatenar em laço cria objeto novo toda vez. Use `StringBuilder` e saiba que `Span<char>` evita cópia. Ref: Microsoft Learn, "Strings". Treino: LC 242 Valid Anagram, LC 125 Valid Palindrome, LC 49 Group Anagrams.

**Projeto 2: Pilha, fila e lista dinâmica "do zero".** Implemente `MinhaLista<T>` (array com crescimento), `MinhaFilaLigada<T>` e `MinhaPilha<T>` com testes xUnit. Pronto quando: 100% dos testes passam, `Add` é O(1) amortizado e você sabe explicar por quê.

## 03. Hash, heap e cache (4 semanas)

**Dor:** buscar numa lista é lento e o cache não pode crescer para sempre. Aqui nascem o `GET` em O(1), a expiração por TTL e o despejo LRU do MiniRedis.

**Tópicos**

1. **Tabela hash (dicionário e conjunto).** Transforma a chave num índice. Média O(1), pior caso O(n) com muitas colisões. Quase todo problema "contar", "achar par" ou "detectar repetido" é um dicionário. `Dictionary<K,V>`, `HashSet<T>`. Ref: *Grokking Algorithms* (cap. 5); CS50, "Hash tables". Treino: LC 1 Two Sum, LC 347 Top K Frequent Elements, LC 706 Design HashMap, LC 560 Subarray Sum Equals K.
2. **Colisões e fator de carga.** Encadeamento versus endereçamento aberto; quando enche, redimensiona e rehasheia. Chave mutável quebra o dicionário: use tipo imutável. Ref: Microsoft Learn, "GetHashCode".
3. **Heap e fila de prioridade.** Sempre dá o menor (ou maior) em O(log n). Use para "os K maiores", "próximo a expirar" e agendar tarefas. `PriorityQueue<T,P>`. Ref: *Introduction to Algorithms* (CLRS, cap. 6). Treino: LC 215 Kth Largest Element, LC 295 Find Median from Data Stream, LC 621 Task Scheduler; HackerRank "Jesse and Cookies".
4. **Cache LRU.** Hash map mais lista duplamente ligada: acha em O(1) e move para a frente em O(1). É a entrevista clássica e o despejo real do MiniRedis. Ref: NeetCode, "LRU Cache". Treino: LC 146 LRU Cache, LC 460 LFU Cache.
5. **Quando usar qual.** Pergunte: preciso de ordem? de busca por chave? de mínimo rápido? de remover do meio? A resposta escolhe a estrutura. Guarde essa tabela no vault.

**Projeto 3: MiniRedis v1.** Em memória, comandos `SET`, `GET`, `DEL`, `EXPIRE` e `TTL`. Use dicionário próprio, heap para a próxima chave a expirar e LRU com limite de N chaves. Pronto quando: `GET` roda em O(1) medido, expiração remove sem varrer tudo e há teste de despejo LRU.

## 04. Árvores e grafos (4 semanas)

**Dor:** dados com hierarquia e relações ("quem depende de quem", "menor caminho") não cabem em sequência. Sem árvore e grafo, cai-se em loops aninhados confusos.

**Tópicos**

1. **Árvore binária e travessias.** Pré, em e pós-ordem (profundidade) e por nível (largura). Quase todo exercício de árvore é recursão sobre filho esquerdo e direito. Treino: LC 104 Maximum Depth, LC 226 Invert Binary Tree, LC 102 Level Order Traversal, LC 543 Diameter of Binary Tree.
2. **Árvore de busca (BST) e balanceamento.** Esquerda menor, direita maior: busca em O(log n) se balanceada, O(n) se degenerada. Na prática use a versão balanceada da biblioteca (`SortedDictionary`, `SortedSet`). Treino: LC 98 Validate BST, LC 230 Kth Smallest in BST, LC 235 Lowest Common Ancestor; HackerRank "Binary Search Tree: Lowest Common Ancestor".
3. **Trie (árvore de prefixos).** Cada nó é uma letra. Autocompletar e busca por prefixo em O(tamanho da palavra), sem varrer todas as chaves. Treino: LC 208 Implement Trie, LC 211 Design Add and Search Words; HackerRank "Contacts".
4. **Grafos: lista de adjacência.** Nós e arestas; dirigido ou não, com ou sem peso. Lista de adjacência para grafos esparsos (quase sempre), matriz para densos. Ref: *Grokking Algorithms* (cap. 6); NeetCode, "Graphs".
5. **BFS e DFS.** Largura acha o menor caminho sem peso; profundidade explora e detecta ciclo. Se o problema pede "menor número de passos", pense BFS. Treino: LC 200 Number of Islands, LC 133 Clone Graph, LC 994 Rotting Oranges, LC 417 Pacific Atlantic Water Flow; HackerRank "BFS: Shortest Reach".
6. **Ordenação topológica e Union-Find.** Topológica ordena dependências (cursos, builds) e detecta ciclo; Union-Find agrupa componentes conectados. Treino: LC 207 Course Schedule, LC 210 Course Schedule II, LC 684 Redundant Connection, LC 547 Number of Provinces; HackerRank "Roads and Libraries".
7. **Caminho mínimo com peso (Dijkstra).** BFS com heap quando as arestas têm custo. Não funciona com peso negativo. Treino: LC 743 Network Delay Time, LC 1631 Path With Minimum Effort.

**Projeto 4: MiniRedis v2 com busca por prefixo e dependências.** Adicione `KEYS prefixo*` usando trie, e um comando `MULTI` onde cada operação declara dependências e a ordem de execução sai da ordenação topológica (com erro claro se houver ciclo). Pronto quando: autocompletar não varre todas as chaves (provado por benchmark) e ciclo é detectado com mensagem.

## 05. Ordenação e busca (3 semanas)

**Dor:** você já tem as estruturas, mas listar o relatório "top 100 por valor" ou achar um item em milhões de linhas ainda demora. Aqui entram ordenar bem e buscar sem varrer tudo.

**Tópicos**

1. **Busca binária.** Em dados ordenados, divide ao meio: O(log n). A variação poderosa é "busca binária na resposta" (ache o menor valor que satisfaz uma condição). Treino: LC 704 Binary Search, LC 33 Search in Rotated Sorted Array, LC 875 Koko Eating Bananas, LC 153 Find Minimum in Rotated Sorted Array.
2. **Ordenações simples.** Bubble, selection e insertion são O(n²); aprenda uma só para entender trocas e estabilidade, depois esqueça. Ref: Visualgo (animações de ordenação).
3. **Merge sort e quick sort.** Dividir para conquistar: O(n log n). Merge é estável e usa memória extra; quick é no lugar mas tem pior caso O(n²) com pivô ruim. Escreva os dois uma vez. Treino: LC 912 Sort an Array, LC 75 Sort Colors, LC 148 Sort List.
4. **Ordenação na biblioteca.** `Array.Sort` e `List.Sort` não são estáveis; `OrderBy` do LINQ é. Passe um comparador consistente (se `a<b` e `b<a`, vira bug). Ref: Microsoft Learn, "IComparer".
5. **Dois ponteiros e janela deslizante.** Troca laço aninhado O(n²) por uma passada O(n). Ordene primeiro quando ajudar. Treino: LC 11 Container With Most Water, LC 15 3Sum, LC 121 Best Time to Buy and Sell Stock, LC 3 Longest Substring Without Repeating Characters, LC 76 Minimum Window Substring.

**Projeto 5: Relatórios do MiniRedis.** Gere 1 milhão de chaves de teste e implemente `TOP N` por tamanho de valor (com heap) e `SCAN` paginado ordenado por chave. Compare com `OrderBy().Take(N)`. Pronto quando: `TOP N` roda em O(n log N) medido e a diferença para ordenar tudo aparece numa tabela.

**Checkpoint Parte A:** sem IA e sem olhar solução, você resolve 2 problemas "médios" de LeetCode em 25 minutos cada, de estruturas diferentes (um hash, um de árvore ou grafo), explicando o Big-O em voz alta. Se não, repita as seções onde travou antes de seguir.

---

# PARTE B: ALGORITMOS

## 06. Padrões de problema (4 semanas)

**Dor:** cada exercício parece novo, porque você tenta resolver do zero em vez de reconhecer o formato. Os problemas de entrevista são ~15 padrões repetidos.

**Tópicos**

1. **Mapa de padrões.** Dois ponteiros, janela deslizante, hash de frequência, pilha monotônica, BFS/DFS, intervalos, heap Top-K, busca binária. A leitura do enunciado ("subarray contíguo", "K maiores", "menor número de passos") aponta o padrão. Ref: NeetCode Roadmap; Blind 75; *Grokking the Coding Interview* (padrões).
2. **Prefix sum e pilha monotônica.** Soma acumulada responde "soma de um trecho" em O(1); pilha monotônica responde "próximo maior". Treino: LC 560 Subarray Sum Equals K, LC 739 Daily Temperatures, LC 84 Largest Rectangle in Histogram.
3. **Intervalos.** Ordene por início e varra: mesclar, inserir, achar conflito de agenda. Treino: LC 56 Merge Intervals, LC 57 Insert Interval, LC 253 Meeting Rooms II, LC 435 Non-overlapping Intervals.
4. **Guloso (greedy).** Escolher o melhor local a cada passo, quando dá para provar que o ótimo global segue. Cuidado: se não consegue justificar, provavelmente é DP. Treino: LC 55 Jump Game, LC 134 Gas Station, LC 45 Jump Game II.
5. **Matriz e simulação.** Percorrer em espiral, rotacionar, marcar zeros. Cuidado com limites e índices. Treino: LC 54 Spiral Matrix, LC 48 Rotate Image, LC 73 Set Matrix Zeroes.
6. **Como estudar os padrões.** Resolva 5 a 8 por padrão, da mesma família, em sequência (aprendizado "em bloco"), e depois misture (aprendizado "intercalado"). Registre num caderno: sinal do enunciado, padrão, armadilha.

**Projeto 6: Parser e executor de comandos.** O MiniRedis recebe texto (`SET a 10 EX 60`). Escreva um tokenizador com pilha (suporte a aspas e escape) e um despachador. Pronto quando: passa 30 casos de borda (aspas aninhadas, espaço extra, comando desconhecido) e erro volta com posição do problema.

## 07. Recursão, backtracking e programação dinâmica (4 semanas)

**Dor:** a solução de força bruta funciona para `n = 10` e morre em `n = 50`. Sem recursão bem pensada e DP, você não sai do exponencial.

**Tópicos**

1. **Recursão e caso base.** Toda recursão precisa de caso base e de passo que se aproxima dele. Profundidade grande estoura a pilha: converta para iteração. Treino: LC 509 Fibonacci Number, LC 50 Pow(x, n), LC 206 Reverse Linked List (recursivo).
2. **Backtracking.** Escolher, explorar, desfazer. Gera subconjuntos, permutações e combinações; poda cedo o que não serve. Treino: LC 78 Subsets, LC 46 Permutations, LC 39 Combination Sum, LC 22 Generate Parentheses, LC 79 Word Search.
3. **DP: subproblemas repetidos.** Se a recursão recalcula o mesmo estado, guarde o resultado (memoização). Receita: defina o estado, a transição e o caso base; depois decida top-down ou tabela. Ref: NeetCode, "1-D Dynamic Programming". Treino: LC 70 Climbing Stairs, LC 198 House Robber, LC 322 Coin Change, LC 139 Word Break, LC 91 Decode Ways; HackerRank "Coin Change".
4. **DP em duas dimensões.** Estado com dois índices: caminhos em grade, subsequências e distância entre strings. Treino: LC 62 Unique Paths, LC 1143 Longest Common Subsequence, LC 72 Edit Distance, LC 300 Longest Increasing Subsequence.
5. **Quando NÃO usar DP.** Sem subproblemas que se repetem, DP só consome memória. Teste: desenhe a árvore de recursão e veja se há nós iguais.

**Projeto 7: Estratégias de despejo plugáveis.** Estenda o MiniRedis para aceitar LRU, LFU e "aleatório" como estratégias. Resolva a escolha com uma interface e escreva um simulador (backtracking/DP) que calcula o melhor despejo possível numa sequência de acessos conhecida, para comparar com cada estratégia. Pronto quando: o simulador mostra a taxa de acerto de cada estratégia num mesmo log de acessos.

## 08. Sistemas, redes e concorrência (4 semanas)

**Dor:** funciona em uma thread com um cliente e quebra com dois. Estrutura de dados correta pode estar errada em ambiente concorrente.

**Tópicos**

1. **Processo, thread e `async`.** Thread é execução paralela; `async/await` libera a thread enquanto espera I/O. Regra: `async` para esperar (rede, disco), thread/`Parallel` para calcular. Ref: Microsoft Learn, "Asynchronous programming". `Task`, `async/await`.
2. **Condição de corrida e travas.** Dois fios mudando o mesmo dado perdem atualização. `lock` resolve com custo; prefira estruturas imutáveis ou `ConcurrentDictionary`. Deadlock: duas travas pedidas em ordem diferente. `lock`, `ConcurrentDictionary`, `Interlocked`. Ref: Microsoft Learn, "Thread safety".
3. **TCP, HTTP e sockets.** TCP entrega bytes em ordem, mas não limites de mensagem: você cria o protocolo (como o Redis faz com RESP). Ref: *Computer Networking: A Top-Down Approach* (cap. 2 e 3); Redis docs, "RESP". `TcpListener`.
4. **Disco, log e persistência.** Gravar em arquivo "só no fim" perde dados na queda. Log append-only (WAL) grava cada operação antes de aplicar e reconstrói o estado ao reiniciar. Ref: Redis docs, "AOF"; *Designing Data-Intensive Applications* (cap. 3).
5. **Complexidade distribuída (introdução).** Rede falha, relógio diverge, mensagem duplica. Ideia-chave: operações idempotentes. Ref: *Designing Data-Intensive Applications* (cap. 8).

**Projeto 8: MiniRedis v3 de rede.** Sirva o MiniRedis por TCP com múltiplos clientes ao mesmo tempo, `lock` ou estruturas concorrentes, e log append-only que reconstrói o estado ao reiniciar. Pronto quando: 50 clientes simultâneos fazendo `INCR` na mesma chave dão o resultado exato e matar o processo no meio não perde comandos confirmados.

## 09. Código limpo e refatoração (3 semanas)

**Dor:** o MiniRedis funciona, mas o arquivo principal tem 800 linhas e cada mudança dá medo. Aqui começa a qualidade, e a refatoração é segura só com testes.

**Tópicos**

1. **Nomes e funções pequenas.** Nome diz intenção, função faz uma coisa, poucos parâmetros. Se precisa de comentário para explicar o "o quê", renomeie. Ref: *Clean Code* (caps. 2 e 3); *A Philosophy of Software Design* (módulos profundos).
2. **Code smells.** Método longo, classe-deus, número mágico, `if` aninhado, código duplicado, comentário que explica código ruim. Ver o cheiro é o primeiro passo. Ref: Refactoring.Guru, "Code smells".
3. **Refatoração segura.** Passos pequenos, teste verde a cada passo: extrair método, renomear, mover, trocar condicional por polimorfismo. Nunca refatore sem teste. Ref: *Refactoring* (Fowler); Refactoring.Guru.
4. **Testes que protegem.** Teste de unidade para a regra, de integração para a borda. Regra: teste comportamento, não implementação; teste que quebra a cada refatoração está mal escrito. `xUnit`, `NSubstitute`, `FluentAssertions`. Ref: *Unit Testing Principles, Practices, and Patterns* (Khorikov).
5. **Tratamento de erro.** Exceção para o inesperado, retorno explícito (`Result`) para falha esperada. Nunca `catch {}` vazio; erro com contexto suficiente para achar a causa. Ref: Microsoft Learn, "Exception best practices".
6. **Katas de refatoração.** Pratique em código ruim já pronto: *Gilded Rose*, *Tennis*, *Bowling Game*, *Mars Rover*. Treino semanal: uma kata, sem olhar solução, comparando depois. Ref: Emily Bache, "Gilded Rose Refactoring Kata"; Exercism (trilha C#).

**Projeto 9: Refatorar o MiniRedis.** Parta de uma versão feia de propósito (ou do seu v3): cubra com testes, ache 10 smells, e refatore em commits pequenos. Pronto quando: nenhum método passa de 20 linhas, cobertura nos comandos principais, e a história do git mostra os passos pequenos com os testes verdes.

**Checkpoint Parte B:** um problema novo de grafo, um de DP e um de backtracking, sem IA; depois uma kata de refatoração completa. Em cada um, diga o padrão em uma frase antes de escrever código.

---

# PARTE C: QUALIDADE E DESIGN

## 10. Princípios de design (3 semanas)

**Dor:** o código está limpo, mas qualquer mudança nova quebra três pontos. O problema agora é de acoplamento, não de estilo.

**Tópicos**

1. **SOLID na prática.** Uma responsabilidade por classe (S), estender sem editar (O), substituir subtipos sem surpresa (L), interfaces pequenas (I), depender de abstração (D). Use para diagnosticar dor, não como lista de checagem. Ref: *Clean Architecture* (Martin); Refactoring.Guru, "SOLID".
2. **Acoplamento e coesão.** Coesão alta: o que muda junto fica junto. Acoplamento baixo: módulo conhece o mínimo do outro. É a métrica por trás de quase todo "código ruim". Ref: *A Philosophy of Software Design*.
3. **Composição sobre herança.** Herança prende; composição permite trocar o comportamento. Use herança só para "é um" verdadeiro. Ref: *Head First Design Patterns* (cap. 1).
4. **Injeção de dependência.** Receba a dependência pronta em vez de criá-la dentro. Facilita teste e troca (por exemplo, trocar a estratégia de despejo). `Microsoft.Extensions.DependencyInjection`. Ref: Microsoft Learn, "Dependency injection".
5. **DRY, KISS, YAGNI.** Duplicar duas vezes é aceitável; abstrair na terceira. Não construa flexibilidade que ninguém pediu: a abstração errada custa mais que a duplicação. Ref: *The Pragmatic Programmer*.
6. **Modelagem do domínio.** Entidade (tem identidade), objeto de valor (compara por valor) e agregado (fronteira de consistência). Encapsule a regra no objeto, não no serviço. Ref: *Domain-Driven Design Distilled* (Vernon).

**Projeto 10: Reorganizar em módulos.** Separe o MiniRedis em `Core` (estruturas e comandos), `Storage` (log), `Network` (TCP) e `App` (composição). Depende só de interfaces entre eles, com injeção de dependência. Pronto quando: você troca o armazenamento por uma versão em memória nos testes sem tocar o `Core`.

## 11. Padrões de projeto (4 semanas)

**Dor:** você resolve o mesmo problema de design de um jeito diferente a cada vez. Os padrões são vocabulário comum e soluções já testadas, desde que aplicados ao problema certo.

**Tópicos**

1. **Quando usar padrão (e quando não).** Padrão é resposta a uma dor concreta: se não há dor, é complexidade grátis. Aprenda os três grupos: criação, estrutura, comportamento. Ref: *Design Patterns* (GoF, introdução); Refactoring.Guru.
2. **Strategy e State.** Strategy troca um algoritmo (despejo LRU/LFU) por interface; State muda o comportamento conforme o estado (conexão aberta, em transação, fechada). Elimina `if/switch` que crescem. Ref: Refactoring.Guru, "Strategy" e "State".
3. **Command e Chain of Responsibility.** Command vira a ação em objeto (`SET`, `GET`), o que permite enfileirar, registrar e desfazer; Chain passa a requisição por etapas (autenticação, validação, execução). Ref: Refactoring.Guru, "Command" e "Chain of Responsibility".
4. **Factory, Builder e Singleton.** Factory escolhe qual objeto criar; Builder monta objeto com muitos parâmetros; Singleton quase sempre é global disfarçado (prefira DI com tempo de vida único). Ref: Refactoring.Guru, "Creational patterns".
5. **Decorator, Adapter e Facade.** Decorator adiciona comportamento sem herdar (log, métrica, cache em volta de um serviço); Adapter encaixa interface incompatível; Facade esconde um subsistema. Ref: Refactoring.Guru, "Structural patterns".
6. **Observer e Mediator.** Observer avisa quem se inscreveu (eventos de expiração de chave); Mediator centraliza a conversa entre objetos para não se acoplarem. Cuidado com vazamento por inscrição esquecida. Ref: Refactoring.Guru, "Observer" e "Mediator".
7. **Repository, Unit of Work e Result.** Repository isola o acesso a dados; Unit of Work agrupa mudanças numa transação; Result evita exceção para falha esperada. Padrões de aplicação, não do GoF, mas diários no backend. Ref: Martin Fowler, "Patterns of Enterprise Application Architecture".

**Projeto 11: Padrões no MiniRedis.** Aplique Command (cada comando é um objeto), Strategy (despejo), Chain (autenticar, validar, executar), Decorator (métricas e log em volta do executor) e Observer (evento de expiração). Pronto quando: adicionar um comando novo é criar uma classe sem tocar o despachador, e você consegue explicar em uma frase por que cada padrão está ali (e onde NÃO usou).

## 12. Design de sistemas (4 semanas)

**Dor:** um único processo não aguenta o volume, a disponibilidade ou o tamanho do time. O trabalho passa a ser escolher trade-offs e justificá-los.

**Tópicos**

1. **Requisitos e estimativa.** Antes de desenhar, estime: leituras e escritas por segundo, tamanho dos dados, latência aceitável. Conta de guardanapo decide se precisa de cluster ou de um servidor só. Ref: *System Design Interview* (Alex Xu, cap. 2).
2. **Escalar: vertical, horizontal e réplicas.** Vertical é mais máquina; horizontal é mais máquinas e vem com custo de consistência. Réplica de leitura alivia leitura, não escrita. Ref: *Designing Data-Intensive Applications* (cap. 5).
3. **Particionamento (sharding) e hash consistente.** Dividir os dados entre nós; hash consistente evita remanejar tudo quando um nó entra ou sai. Aplicação direta ao MiniRedis em cluster. Ref: *DDIA* (cap. 6); *System Design Interview* (cap. 5).
4. **Consistência e CAP.** Em partição de rede você escolhe entre consistência e disponibilidade. Consistência eventual é aceitável para contador de visitas, não para saldo bancário. Ref: *DDIA* (cap. 9).
5. **Cache, fila e CDN.** Cache reduz leitura (cuidado com invalidação); fila desacopla produtor de consumidor e absorve picos; CDN serve o estático perto do usuário. Ref: *System Design Interview*.
6. **Arquitetura: monólito, modular e microsserviço.** Comece pelo monólito modular; divida só quando a dor de time ou de escala justificar. Microsserviço troca complexidade de código por complexidade de operação. Ref: Martin Fowler, "Monolith First".
7. **Como praticar.** Faça 1 desenho por semana: encurtador de URL, rate limiter, feed de notícias, chat. Explique em voz alta em 30 minutos e anote os trade-offs. Ref: GitHub, "system-design-primer".

**Projeto 12: MiniRedis em cluster (desenho + protótipo).** Desenhe e prototipe 3 nós com particionamento por hash consistente e uma réplica por nó, e escreva um ADR (registro de decisão) para cada escolha. Pronto quando: ao derrubar um nó, somente suas chaves ficam indisponíveis, e o ADR diz o que foi sacrificado (consistência ou disponibilidade).

## 13. Dirigindo a IA (contínuo, 2 semanas de foco)

**Dor:** a IA gera código que parece certo, passa em um teste e esconde um erro de complexidade, de borda ou de design. Sem o repertório das seções anteriores você não tem como perceber.

**Tópicos**

1. **O que pedir: contexto, restrição e critério.** Prompt bom diz o problema, a entrada e o limite de tamanho (`n ≤ 10⁵`), o custo aceitável, a linguagem e o critério de pronto. "Faça um cache" gera lixo; "LRU com get e put em O(1), capacidade fixa, thread-safe, com testes" gera código revisável.
2. **Peça a estrutura, não só o código.** Pergunte primeiro "qual estrutura de dados e por quê, com a complexidade de cada operação?", valide contra o seu mapa, e só então peça o código. Se a escolha estiver errada, o código bonito não salva.
3. **Revisar o que a IA escreveu.** Checklist: complexidade real (laço escondido dentro de `Contains`/`IndexOf`), casos de borda (vazio, um elemento, duplicado, negativo, overflow), concorrência, nomes, tratamento de erro, vazamento de recurso. Rode e teste; não leia só.
4. **Teste primeiro, para a IA acertar.** Escreva (ou peça) os testes antes do código: casos de borda, limites e um teste de desempenho. Os testes viram a especificação executável que prende o modelo. Ref: Kent Beck, *Test-Driven Development*.
5. **Quando escrever à mão.** Escreva você mesma o que está aprendendo, o núcleo crítico (segurança, dinheiro, concorrência) e o que você não consegue revisar. Delegue boilerplate, mapeamento, testes repetitivos e primeiras versões que você vai conferir.
6. **Pedir padrão e refatoração com precisão.** Em vez de "melhore o código", diga: "extraia a estratégia de despejo atrás de uma interface, sem mudar o comportamento, mantendo os testes verdes". Peça mudanças pequenas e verificáveis, um commit por vez.
7. **Detectar alucinação técnica.** A IA inventa método de biblioteca, afirma complexidade errada e cita "padrão" que não se aplica. Confira na documentação oficial e rode o código; quando uma afirmação for decisiva, peça a fonte e verifique.
8. **Seu mapa pessoal.** O vault vira o seu "contexto" reutilizável: as notas "o que é, quando usar, quando não usar" de cada tópico entram no prompt do projeto. Quanto melhor o mapa, melhor você guia.

**Projeto 13: MiniRedis com IA, auditado.** Peça à IA 3 funcionalidades novas (por exemplo, `HSET/HGET`, `INCRBY` atômico e `SCAN` paginado) usando o roteiro do tópico 2 (estrutura e custo antes do código) e testes escritos antes. Depois audite cada resposta com o checklist do tópico 3 e registre os erros que ela deixou passar. Pronto quando: você tem uma lista de pelo menos 5 falhas reais que você achou na saída do modelo e a correção de cada uma com teste.

**Checkpoint Parte C:** numa revisão de design simulada, você escolhe uma arquitetura para o MiniRedis, justifica os trade-offs, aponta o padrão de projeto de cada ponto de extensão, e encontra dois erros propositais num código gerado por IA.

---

## Como treinar com LeetCode e HackerRank (rotina semanal)

Fora o estudo dos tópicos, mantenha esta rotina leve ao longo dos 12 meses:

| Dia | Atividade | Tempo |
|---|---|---|
| 1 | 1 problema novo do padrão da semana, 25 min tentando; depois estude a solução | 45 min |
| 2 | Refaça o problema de ontem sem ver | 25 min |
| 3 | 1 problema novo, mesma família | 45 min |
| 4 | 1 kata de refatoração (Parte C) ou 1 desenho de sistema | 60 min |
| 5 | Revisão: releia suas 3 linhas de cada problema e reescreva a mais fraca | 30 min |

**Listas de partida (nesta ordem):**

1. **NeetCode 150** ou **Blind 75**: a lista base, já agrupada por padrão. Feche os "fáceis" e "médios" de cada grupo antes dos "difíceis".
2. **HackerRank, "Interview Preparation Kit"**: boa para fixar arrays, strings, hash, ordenação, pilhas, filas, árvores, grafos e DP em ordem.
3. **Exercism (trilha C#)**: exercícios menores com revisão de mentor; ótimo para legibilidade e idioma da linguagem.
4. **Advent of Code**: um problema por dia em dezembro; treina decompor problema maior sem receita.
5. **Codewars (katas)**: variedade e leitura da solução dos outros para ver estilo.

**Regras para não virar decoreba:**

- Não conte problemas resolvidos; conte **padrões que você reconhece sozinha**.
- Não passe de 25 minutos sem tentar de novo por outro ângulo; se travar, leia só a dica, não o código inteiro.
- Depois de resolver, escreva em uma frase: "reconheci por causa de ___ e usei ___".
- Reescreva em outra linguagem ou de outra forma uma vez por semana (recursivo versus iterativo) para provar que entendeu.

## Mapa rápido: problema → estrutura ou padrão

Cole este mapa no contexto do projeto quando pedir código à IA. Ele é o resumo operacional das seções 02 a 07.

| O enunciado diz... | Pense em... |
|---|---|
| "contar", "achar repetido", "achar par que soma X" | Hash map ou hash set |
| "os K maiores/menores", "próximo a expirar" | Heap (fila de prioridade) |
| "subarray ou substring contígua" | Janela deslizante ou prefix sum |
| "ordenado" ou "rotacionado" | Busca binária |
| "parênteses", "desfazer", "próximo maior" | Pilha ou pilha monotônica |
| "menor número de passos" (sem peso) | BFS |
| "todas as combinações/subconjuntos" | Backtracking |
| "número de maneiras", "mínimo/máximo" com escolhas repetidas | Programação dinâmica |
| "dependências", "ordem de execução" | Ordenação topológica |
| "grupos conectados" | Union-Find ou DFS |
| "prefixo", "autocompletar" | Trie |
| "intervalos", "agenda" | Ordenar por início e varrer |
| "menor caminho com custo" | Dijkstra |
| "O(1) e remover o mais antigo" | Hash + lista duplamente ligada |

## Quanto tempo leva e o que pular

- **Ritmo realista:** 6 a 8 h/semana por ~12 meses. Se tiver 3 a 4 h/semana, dobre o prazo; não corte o ciclo do tópico, corte tópicos opcionais.
- **Se o objetivo for só dirigir a IA no trabalho** (sem entrevista): priorize 02, 03, 04, 09, 10, 11, 12 e 13; reduza 05, 06 e 07 a um tópico de cada, fazendo os exercícios mais representativos.
- **Se o objetivo for entrevista:** aumente a dose de 06 e 07 (NeetCode 150 inteiro) e faça entrevistas simuladas.
