import { z } from 'zod';
import { baseProcedure, createTRPCRouter } from '../init';
import { TRPCError } from '@trpc/server';

export type Tarefa = {
  id: number;
  titulo: string;
  descricao: string | null;
  dataCriacao: Date,
};

const storage = globalThis as unknown as { tarefas: Tarefa[], nextId: number };

storage.tarefas ??= [];
storage.nextId ??= 1;

// uncomment line to automatically generate tarefas

// for (let i = 0; i < 50; i++) {
//   if (storage.tarefas.length >= 50) break;

//   storage.tarefas.unshift({
//     id: storage.nextId++,
//     titulo: `Tarefa ${i + 1}`,
//     descricao: `Descrição da tarefa ${i + 1}`,
//     dataCriacao: new Date(),
//   });
// }

const titulo = z.string().trim().min(1, "O título é obrigatório");
const descricao = z.string().trim().optional();

export const appRouter = createTRPCRouter({

  criarTarefa: baseProcedure.input(
    z.object({
      titulo: titulo,
      descricao: descricao,
    }),
  ).mutation((opts) => {
      const tarefa: Tarefa = {
        id: storage.nextId++,
        titulo: opts.input.titulo,
        descricao: opts.input.descricao ?? null,
        dataCriacao: new Date(),
      };
      storage.tarefas.unshift(tarefa);
      return tarefa;
    }
  ),

  listarTarefas: baseProcedure.input(
    z.object({ cursor: z.number().optional() }).optional(),
  ).query(opts => {
    const cursor = opts.input?.cursor;

    const pageSize = 20;

    const tarefas = storage.tarefas
      .filter(t => cursor == null || t.id < cursor)
      .slice(0, pageSize + 1);

    let nextCursor: number | undefined = undefined;

    if (tarefas.length > pageSize) {
      tarefas.pop();
      nextCursor = tarefas[tarefas.length - 1].id;
    }

    return { tarefas, nextCursor };
  }),

  atualizarTarefaPorId: baseProcedure
    .input(
      z.object({ id: z.number(), titulo: titulo, descricao: descricao })
    ).mutation((opts) => {
      const { input } = opts;

      const tarefaIndex = procurarIndexTarefaPorId(input.id);

      let tarefa = storage.tarefas[tarefaIndex];

      tarefa = {
        ...tarefa,
        titulo: input.titulo ?? tarefa.titulo,
        descricao: input.descricao ?? tarefa.descricao,
      };
      
      storage.tarefas[tarefaIndex] = tarefa;

      return tarefa;
    }),

  apagarTarefaPorId: baseProcedure.input(
    z.object({ id: z.number() })
  ).mutation((opts) => {
    const { input } = opts;

    const tarefaIndex = procurarIndexTarefaPorId(input.id);

    if (tarefaIndex === -1) throw new TRPCError({
      code: 'NOT_FOUND',
      message: `Tarefa com id ${input.id} não encontrada`,
    });

    storage.tarefas.splice(tarefaIndex, 1);

    return input.id;
  }),

  buscarTarefaPorId: baseProcedure.input(
    z.object({ id: z.number() })
  ).query((opts) => {
    return storage.tarefas[procurarIndexTarefaPorId(opts.input.id)];
  }),

  hello: baseProcedure
    .input(
      z.object({
        text: z.string(),
      }),
    )
    .query((opts) => {
      return {
        greeting: `hello ${opts.input.text}`,
      };
    }),
});

export const procurarIndexTarefaPorId = (id : number): number => {
  const tarefaIndex = storage.tarefas.findIndex(t => t.id === id);

  if (tarefaIndex === -1) throw new TRPCError({
    code: 'NOT_FOUND',
    message: `Tarefa não encontrada`,
  });

  return tarefaIndex;
}

export type AppRouter = typeof appRouter;