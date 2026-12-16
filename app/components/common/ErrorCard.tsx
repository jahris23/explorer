import { Card } from '@/app/shared/ui/Card';
import { DataState } from '@/app/shared/ui/DataState';

export function ErrorCard({
    retry,
    retryText,
    text,
    subtext,
}: {
    retry?: () => void;
    retryText?: string;
    text: string;
    subtext?: string;
}) {
    return (
        <Card ui="dashkit" variant="section">
            <DataState variant="error" retry={retry} retryText={retryText}>
                {text}
                {retry && subtext && <span className="font-normal text-muted">{subtext}</span>}
            </DataState>
        </Card>
    );
}
