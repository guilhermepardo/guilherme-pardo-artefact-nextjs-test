import TarefaForm from './tarefa-form';

import { Tarefa } from '@/trpc/routers/_app';

import { caller } from '@/trpc/server';

export default async function TarefaPage({ params }: { params: Promise<{ id?: string[] }> }) {
    const { id } = await params;
    let tarefa : Tarefa | undefined = undefined;

    if (id) {
        try {
            tarefa = await caller.buscarTarefaPorId({ id: Number(id[0]) });
        } catch (error : any) {
            return <div> { error.message } </div>
        }
    }

    return <TarefaForm tarefa={tarefa}></TarefaForm>
}