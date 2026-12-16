import { Card } from '@/app/shared/ui/Card';
import { DataState } from '@/app/shared/ui/DataState';

export function LoadingCard({ message }: { message?: string }) {
    return (
        <Card ui="dashkit" variant="section">
            <DataState variant="loading">{message || 'Loading'}</DataState>
        </Card>
    );
}
