import { getQueryClient, HydrateClient, trpc } from '@/trpc/server';
import { Tarefas } from './tarefas';

export default async function Home() {
  await getQueryClient().fetchInfiniteQuery(trpc.listarTarefas.infiniteQueryOptions({}),);
  return (
    <HydrateClient> 
      <Tarefas />
    </HydrateClient>
  );
}