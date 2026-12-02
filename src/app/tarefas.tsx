'use client';

import { useTRPC } from '@/trpc/client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import InfoToast from './info-toast';
import { useState } from 'react';

export function Tarefas() {
    const trpc = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();

    const [infoMessage, setInfoMessage] = useState('');
    const [infoStatus, setInfoStatus] = useState('info');

    const deleteTarefaMutation = useMutation(trpc.apagarTarefaPorId.mutationOptions({
        onMutate: () => { setInfoStatus('info'); setInfoMessage('Excluindo tarefa'); },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: trpc.listarTarefas.infiniteQueryKey({}) });
            setInfoStatus('success');
            setInfoMessage('Excluído com sucesso');
        },
        onError: (error: any) => {
            setInfoStatus('error');
            setInfoMessage(error.message);
        },
        onSettled: () => {
            setTimeout(() => {
                setInfoMessage('');
                setInfoStatus('');
            }, 3000);
        }
    }));

    const tarefasQuery = useInfiniteQuery(trpc.listarTarefas.infiniteQueryOptions(
        {}, { getNextPageParam: (ultimaPagina) => ultimaPagina.nextCursor },
    ),);

    let darkText = { color: '#000' };

    if (tarefasQuery.isError) {
        return <div style={darkText}>Erro ao carregar tarefas</div>;
    }

    const tarefas = tarefasQuery.data?.pages.flatMap((pagina) => pagina.tarefas) ?? [];

    if (tarefas.length === 0) {
        return <div style={darkText}>Crie uma tarefa</div>;
    }

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        console.log('handleScroll', e);

        const target = e.target as HTMLDivElement;
        if (target.scrollHeight - target.scrollTop === target.clientHeight) {
            tarefasQuery.fetchNextPage();
        }
    };

    const toastStatus = (): 'info' | 'error' | 'success' => {

        if (
            infoStatus.trim().length > 0 && infoStatus == 'info' || infoStatus == 'error' || infoStatus == 'success'
        ) return infoStatus;

        if (tarefasQuery.isFetchingNextPage) return 'info';

        if (tarefasQuery.isFetchNextPageError) return 'error';

        if (deleteTarefaMutation.isSuccess) return 'success';

        return 'success';
    };

    const toastMessage = (): string => {

        if (infoMessage.trim().length > 0) return infoMessage;

        if (tarefasQuery.isFetchingNextPage) return 'Carregando mais tarefas';

        if (tarefasQuery.isFetchNextPageError) return 'Erro ao carregar mais tarefas';

        return '';
    };

    const btnStyle = { height: 'auto', width: 'auto', padding: '1rem', cursor: 'pointer' };

    return (
        <div style={{ height: '100vh', overflowY: 'auto' }} onScroll={handleScroll}>

            {(
                infoMessage.trim().length > 0 || tarefasQuery.isFetchingNextPage || tarefasQuery.isFetchNextPageError) && (
                    <InfoToast status={toastStatus()} message={toastMessage()} />
                )}

            <button onClick={() => router.push('/tarefa')} style={{ ...btnStyle, background: 'green' }} >
                Criar Tarefa
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: 'auto', borderBottom: '1px solid #000', padding: '1rem 0' }}>
                {tarefas.map((tarefa) => (
                    <div key={tarefa.id} style={{ color: '#000', display: 'flex', gap: '1rem', borderBottom: '1px solid #000', padding: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>{tarefa.titulo}</div>
                        <div>{tarefa.descricao}</div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => router.push(`/tarefa/${tarefa.id}`)}
                                style={{ ...btnStyle, background: 'green' }}
                            > Editar
                            </button>
                            <button
                                onClick={() => deleteTarefaMutation.mutate({ id: tarefa.id })}
                                style={{ ...btnStyle, background: 'red' }}
                            > Excluir
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}