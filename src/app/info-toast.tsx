
export default function InfoToast({ status, message }: { status: 'info' | 'error' | 'success' | undefined, message: string }) {

    const statusColors = { info: '#555', error: '#ff474d', success: '#27ae60' };

    return (
        <div
            style={{
                position: 'fixed',
                top: '1rem',
                right: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                zIndex: 1000,
                background: statusColors[status],
                color: '#fff',
                width: 'auto',
                height: 'auto',
                alignItems: 'center',
                padding: '1rem'
            }}
        >
            {message}
        </div>
    );

}