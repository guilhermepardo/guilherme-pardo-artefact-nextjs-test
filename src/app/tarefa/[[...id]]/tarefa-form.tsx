'use client'

import { useTRPC } from "@/trpc/client";
import { Tarefa } from "@/trpc/routers/_app";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TRPCError } from "@trpc/server";
import { useRouter } from "next/navigation";
import { useState } from "react";
import InfoToast from "@/app/info-toast";

export default function TarefaForm({ tarefa }: { tarefa: Tarefa | undefined | null }) {
    const [titulo, setTitulo] = useState(tarefa?.titulo || '');
    const [descricao, setDescricao] = useState(tarefa?.descricao || '');

    const [infoMessage, setInfoMessage] = useState('');
    const [infoStatus, setInfoStatus] = useState('info');

    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const router = useRouter();

    const handleCreationResult = {
        onMutate: () => { setInfoStatus('info'); setInfoMessage('Criando tarefa'); },

        onSuccess: (data: Tarefa) => {
            setInfoStatus('success');
            setInfoMessage('Tarefa criada!');
            tarefaUpdateAction();
        },

        onError: (error: TRPCError) => { setErrorToast(error) },

        onSettled: () => { hideToast(); }
    };

    const handleUpdateResult = {
        onMutate: () => { setInfoStatus('info'); setInfoMessage('Atualizando tarefa'); },
        onSuccess: (data: Tarefa) => {
            setInfoStatus('success');
            setInfoMessage('Tarefa atualizada!');
            tarefaUpdateAction();
        },
        onError: (error: TRPCError) => { setErrorToast(error) },
        onSettled: () => { hideToast(); }
    };

    const tarefaUpdateAction = () => {
        queryClient.invalidateQueries(trpc.listarTarefas.infiniteQueryKey({}));
        router.push('/');
    }

    const setErrorToast = (error: TRPCError) => {
        setInfoStatus('error'); setInfoMessage(error.message);
    }

    const hideToast = () => { setTimeout(() => { setInfoMessage(''); setInfoStatus(''); }, 3000); }

    const criarTarefaMutation = useMutation(trpc.criarTarefa.mutationOptions(handleCreationResult));
    const atualizarTarefaMutation = useMutation(trpc.atualizarTarefaPorId.mutationOptions(handleUpdateResult));

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
    
        if (titulo.trim().length < 1) {
            setInfoStatus('error'); 
            setInfoMessage('Tarefa precisa de titulo');
            hideToast();
            return;
        }

        let payload = { titulo, descricao };

        if (!tarefa) {
            criarTarefaMutation.mutate(payload);
            return;
        }

        atualizarTarefaMutation.mutate({ id: tarefa.id, ...payload })
    }

    const toastStatus = (): 'info' | 'error' | 'success' => {

        if (
            infoStatus.trim().length > 0 && infoStatus == 'info' || infoStatus == 'error' || infoStatus == 'success'
        ) return infoStatus;

        return 'success';
    };

    const inputStyle = { background: '#fff', color: '#333', width: '20rem', height: '2.5rem', padding: '1rem' };


    return (
        <>
            {infoMessage.trim().length > 0 && <InfoToast status={toastStatus()} message={infoMessage} />}

            <form onSubmit={handleSubmit} style={{
                padding: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '1rem',
            }}>
                <input
                    placeholder="Título"
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    style={inputStyle}
                />
                <input
                    placeholder="Descrição"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    style={inputStyle}
                />
                <button
                    type="submit"
                    style={{ height: 'auto', width: 'auto', padding: '1rem', cursor: 'pointer', color: '#fff', background: 'green' }}
                > {tarefa ? 'Atualizar' : 'Criar'}
                </button>
            </form>
        </>
    );

}